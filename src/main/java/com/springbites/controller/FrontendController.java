package com.springbites.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Page URLs belong to React Router, so refreshing /cart must return the React app, not a 404. */
@Controller
public class FrontendController {

    @GetMapping({"/menu/{id}", "/cart", "/orders", "/login", "/register", "/admin"})
    public String reactApp() {
        return "forward:/index.html";
    }
}
