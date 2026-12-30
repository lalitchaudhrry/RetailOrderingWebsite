package com.springbites.config;

import com.springbites.entity.*;
import com.springbites.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Locale;

/** Fills an empty database with the menu, and creates the admin if ADMIN_EMAIL and ADMIN_PASSWORD are set. */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private final ProductRepository products;
    private final CategoryRepository categories;
    private final BrandRepository brands;
    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed-menu:true}")
    private boolean seedMenu;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (seedMenu && products.count() == 0) {
            seedMenu();
        }
        if (!adminEmail.isBlank() && !adminPassword.isBlank()) {
            createAdmin(adminEmail.trim().toLowerCase(Locale.ROOT));
        }
    }

    private void createAdmin(String email) {
        if (users.findByEmail(email).isPresent()) {
            return;
        }
        User admin = new User();
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        users.save(admin);
        log.info("Admin account created");
    }

    private void seedMenu() {
        Brand kitchen = brand("SpringBites Kitchen");
        Brand coolers = brand("SpringBites Coolers");

        Category pizza = category("Pizzas");
        add(pizza, kitchen, "Margherita", "margherita", true, 249, "Tomato, mozzarella and fresh basil");
        add(pizza, kitchen, "Corn & Capsicum", "corn-capsicum", true, 279, "Sweet corn, green capsicum and oregano");
        add(pizza, kitchen, "Paneer Tikka", "paneer-tikka", true, 349, "Charred paneer, red onion and tikka masala");
        add(pizza, kitchen, "Mushroom & Olive", "mushroom-olive", true, 329, "Roasted mushrooms and black olives");
        add(pizza, kitchen, "Pepperoni", "pepperoni", false, 399, "Chicken pepperoni on a double layer of cheese");
        add(pizza, kitchen, "Chicken Tikka", "chicken-tikka", false, 399, "Tandoori chicken, onion and coriander");
        add(pizza, kitchen, "Tomato & Rocket", "tomato-rocket", true, 339, "Cherry tomatoes, rocket and shaved cheese");
        add(pizza, kitchen, "Four Cheese", "four-cheese", true, 379, "Mozzarella, cheddar, parmesan and blue cheese");

        Category sides = category("Breads & sides");
        add(sides, kitchen, "Garlic Bread Round", "garlic-bread", true, 149, "Whole round with garlic butter and herbs");
        add(sides, kitchen, "Cheesy Breadsticks", "breadsticks", true, 169, "Six sticks, baked under mozzarella");
        add(sides, kitchen, "Calzone", "calzone", true, 219, "Folded pizza filled with sauce and cheese");
        add(sides, kitchen, "Herb Dip", "herb-dip", true, 39, "Cool, creamy and made for crusts");

        Category drinks = category("Drinks");
        add(drinks, coolers, "Iced Cola", "cola", true, 69, "Over ice, extra fizz");
        add(drinks, coolers, "Fresh Lime Soda", "lime-soda", true, 79, "Lime, mint and soda, sweet or salted");
        add(drinks, coolers, "Mango Lassi", "mango-lassi", true, 99, "Thick mango and curd with pistachio");
        add(drinks, coolers, "Iced Coffee", "iced-coffee", true, 119, "Slow-brewed, with a swirl of cream");

        Category desserts = category("Desserts");
        add(desserts, kitchen, "Choco Lava Cake", "lava-cake", true, 109, "Warm cake with a molten middle");
        add(desserts, kitchen, "Tiramisu", "tiramisu", true, 159, "Coffee-soaked sponge, cream and cocoa");

        log.info("Menu seeded with {} products", products.count());
    }

    private Brand brand(String name) {
        Brand brand = new Brand();
        brand.setName(name);
        return brands.save(brand);
    }

    private Category category(String name) {
        Category category = new Category();
        category.setName(name);
        return categories.save(category);
    }

    private void add(Category category, Brand brand, String name, String imageKey,
                     boolean vegetarian, int price, String description) {
        Product product = new Product();
        product.setName(name);
        product.setDescription(description);
        product.setImageKey(imageKey);
        product.setVegetarian(vegetarian);
        product.setPrice(BigDecimal.valueOf(price));
        product.setStock(50);
        product.setCategory(category);
        product.setBrand(brand);
        products.save(product);
    }
}
