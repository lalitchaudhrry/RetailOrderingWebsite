package com.springbites;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.springbites.entity.Product;
import com.springbites.repository.ProductRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

@SpringBootTest
@AutoConfigureMockMvc
class OrderingFlowTests {

    private static final String ADDRESS = "{\"deliveryAddress\":\"12 Test Street\"}";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired ProductRepository products;

    @Test
    void menuIsPublicButCartNeedsLogin() throws Exception {
        assertThat(body(call(HttpMethod.GET, "/api/products", null, null))).hasSize(18);
        assertThat(call(HttpMethod.GET, "/api/cart", null, null).getStatus()).isEqualTo(401);
        assertThat(call(HttpMethod.GET, "/api/cart", "not-a-real-token", null).getStatus()).isEqualTo(401);
        assertThat(call(HttpMethod.GET, "/api/products", "not-a-real-token", null).getStatus()).isEqualTo(200);
    }

    @Test
    void cartKeepsItemsAndMergesRepeats() throws Exception {
        String token = newUser();
        long id = product("Merge test", 100, 10);
        add(token, id, 1);
        add(token, id, 2);

        JsonNode cart = body(call(HttpMethod.GET, "/api/cart", token, null));
        assertThat(cart.get("items")).hasSize(1);
        assertThat(cart.get("items").get(0).get("quantity").asInt()).isEqualTo(3);
        assertThat(cart.get("totalAmount").asInt()).isEqualTo(300);

        assertThat(add(token, id, 8).getStatus()).isEqualTo(409);
        assertThat(add(token, id, 0).getStatus()).isEqualTo(400);
    }

    @Test
    void placingAnOrderReducesStockAndEmptiesCart() throws Exception {
        String token = newUser();
        long id = product("Order test", 150, 10);
        add(token, id, 4);

        MockHttpServletResponse order = call(HttpMethod.POST, "/api/orders", token, ADDRESS);
        assertThat(order.getStatus()).isEqualTo(201);
        assertThat(body(order).get("totalAmount").asInt()).isEqualTo(600);
        assertThat(stock(id)).isEqualTo(6);
        assertThat(body(call(HttpMethod.GET, "/api/cart", token, null)).get("items")).isEmpty();
        assertThat(body(call(HttpMethod.GET, "/api/orders", token, null))).hasSize(1);

        // Another user sees none of it
        assertThat(body(call(HttpMethod.GET, "/api/orders", newUser(), null))).isEmpty();
    }

    @Test
    void failedOrderRollsBackEverything() throws Exception {
        String token = newUser();
        long plenty = product("Plenty", 10, 10);
        long scarce = product("Scarce", 10, 5);
        add(token, plenty, 2);
        add(token, scarce, 5);
        setStock(scarce, 1);

        assertThat(call(HttpMethod.POST, "/api/orders", token, ADDRESS).getStatus()).isEqualTo(409);
        assertThat(stock(plenty)).isEqualTo(10);
        assertThat(body(call(HttpMethod.GET, "/api/cart", token, null)).get("items")).hasSize(2);
    }

    @Test
    void lastItemsAreNeverOversold() throws Exception {
        long id = product("Last three", 10, 3);
        List<Callable<Integer>> checkouts = new ArrayList<>();
        for (int i = 0; i < 8; i++) {
            String token = newUser();
            add(token, id, 1);
            checkouts.add(() -> call(HttpMethod.POST, "/api/orders", token, ADDRESS).getStatus());
        }
        assertThat(runTogether(checkouts)).filteredOn(s -> s == 201).hasSize(3);
        assertThat(stock(id)).isZero();
    }

    @Test
    void doubleClickPlacesOneOrder() throws Exception {
        String token = newUser();
        long id = product("Double click", 10, 10);
        add(token, id, 1);
        Callable<Integer> checkout = () -> call(HttpMethod.POST, "/api/orders", token, ADDRESS).getStatus();

        assertThat(runTogether(List.of(checkout, checkout))).containsExactlyInAnyOrder(201, 400);
        assertThat(stock(id)).isEqualTo(9);
    }

    @Test
    void onlyAdminsChangeTheMenu() throws Exception {
        String pizza = """
                {"name":"Test pizza","price":199.50,"stock":5,"categoryId":1,"brandId":1}""";
        assertThat(call(HttpMethod.POST, "/api/admin/products", null, pizza).getStatus()).isEqualTo(401);
        assertThat(call(HttpMethod.POST, "/api/admin/products", newUser(), pizza).getStatus()).isEqualTo(403);

        String admin = body(call(HttpMethod.POST, "/api/auth/login", null,
                credentials("admin@test.com", "admin-password"))).get("token").asText();
        MockHttpServletResponse created = call(HttpMethod.POST, "/api/admin/products", admin, pizza);
        assertThat(created.getStatus()).isEqualTo(201);

        String url = "/products/" + body(created).get("id").asLong();
        assertThat(call(HttpMethod.PUT, "/api/admin" + url, admin, pizza.replace("199.50", "210")).getStatus())
                .isEqualTo(200);
        assertThat(body(call(HttpMethod.GET, "/api" + url, null, null)).get("price").asInt()).isEqualTo(210);
        assertThat(call(HttpMethod.DELETE, "/api/admin" + url, admin, null).getStatus()).isEqualTo(204);
        assertThat(call(HttpMethod.GET, "/api" + url, null, null).getStatus()).isEqualTo(404);
    }

    @Test
    void loginErrorsDoNotRevealWhichEmailsExist() throws Exception {
        String email = UUID.randomUUID() + "@test.com";
        call(HttpMethod.POST, "/api/auth/register", null, credentials(email, "password1"));
        MockHttpServletResponse wrongPassword =
                call(HttpMethod.POST, "/api/auth/login", null, credentials(email, "password2"));
        MockHttpServletResponse noSuchUser =
                call(HttpMethod.POST, "/api/auth/login", null, credentials("nobody@test.com", "password2"));

        assertThat(wrongPassword.getStatus()).isEqualTo(401);
        assertThat(noSuchUser.getStatus()).isEqualTo(401);
        assertThat(wrongPassword.getContentAsString()).isEqualTo(noSuchUser.getContentAsString());
        assertThat(call(HttpMethod.POST, "/api/auth/register", null, credentials(email, "password1")).getStatus())
                .isEqualTo(409);
    }

    // ---- helpers

    private List<Integer> runTogether(List<Callable<Integer>> tasks) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(tasks.size());
        try {
            List<Integer> results = new ArrayList<>();
            for (Future<Integer> future : pool.invokeAll(tasks)) {
                results.add(future.get());
            }
            return results;
        } finally {
            pool.shutdown();
        }
    }

    private long product(String name, int price, int stock) {
        Product seeded = products.findAll().get(0);
        Product product = new Product();
        product.setName(name);
        product.setPrice(BigDecimal.valueOf(price));
        product.setStock(stock);
        product.setCategory(seeded.getCategory());
        product.setBrand(seeded.getBrand());
        product.setActive(true);
        long id = products.save(product).getId();
        hiddenAfterwards.add(id);
        return id;
    }

    private final List<Long> hiddenAfterwards = new ArrayList<>();

    @AfterEach
    void hideTestProducts() {
        hiddenAfterwards.forEach(id -> {
            Product product = products.findById(id).orElseThrow();
            product.setActive(false);
            products.save(product);
        });
    }

    private int stock(long id) {
        return products.findById(id).orElseThrow().getStock();
    }

    private void setStock(long id, int stock) {
        Product product = products.findById(id).orElseThrow();
        product.setStock(stock);
        products.save(product);
    }

    private String newUser() throws Exception {
        String email = UUID.randomUUID() + "@test.com";
        return body(call(HttpMethod.POST, "/api/auth/register", null, credentials(email, "password1")))
                .get("token").asText();
    }

    private String credentials(String email, String password) {
        return "{\"email\":\"%s\",\"password\":\"%s\"}".formatted(email, password);
    }

    private MockHttpServletResponse add(String token, long productId, int quantity) throws Exception {
        return call(HttpMethod.POST, "/api/cart/add", token,
                "{\"productId\":%d,\"quantity\":%d}".formatted(productId, quantity));
    }

    private MockHttpServletResponse call(HttpMethod method, String url, String token, String body) throws Exception {
        var builder = request(method, url);
        if (token != null) builder.header("Authorization", "Bearer " + token);
        if (body != null) builder.contentType(MediaType.APPLICATION_JSON).content(body);
        return mvc.perform(builder).andReturn().getResponse();
    }

    private JsonNode body(MockHttpServletResponse response) throws Exception {
        return json.readTree(response.getContentAsString());
    }
}
