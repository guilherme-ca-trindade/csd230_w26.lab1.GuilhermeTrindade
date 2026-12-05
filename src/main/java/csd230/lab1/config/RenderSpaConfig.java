package csd230.lab1.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.Ordered;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Lab 7: on Render the React build is served by Spring from the same origin, so a direct
 * GET or a browser refresh of a React route has to reach /index.html instead of 404ing.
 *
 * These are exactly the paths declared in frontend/src/App.jsx, listed one by one rather
 * than as a catch-all: /api/rest, unknown APIs and missing assets must keep their real
 * responses. /login and /cart are included because this application does have React pages
 * for them. The forward is render-only, so ordinary local MVC routing is untouched.
 */
@Configuration
@Profile("render")
public class RenderSpaConfig implements WebMvcConfigurer {

    public static final String[] DOCUMENT_PATHS = {
        "/", "/inventory", "/add", "/magazines", "/boardgames", "/boardgames/add",
        "/login", "/cart"
    };

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.setOrder(Ordered.HIGHEST_PRECEDENCE);
        for (String path : DOCUMENT_PATHS) {
            registry.addViewController(path).setViewName("forward:/index.html");
        }
    }
}
