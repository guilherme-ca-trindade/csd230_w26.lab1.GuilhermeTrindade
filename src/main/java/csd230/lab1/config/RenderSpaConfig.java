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
 * These are exactly the paths declared in frontend/src/lib/routes.js, listed one by one
 * rather than as a catch-all: /api/rest, unknown APIs and missing assets must keep their
 * real responses. /login and /cart are included because this application does have React
 * pages for them. The forward is render-only, so ordinary local MVC routing is untouched.
 *
 * Lab 8: the catalogue moved under /shop. The old list was /inventory for books next to
 * /magazines and /boardgames, with the book create page at a bare /add. Putting the React
 * catalogue under its own prefix also keeps it clear of the MVC pages, which still own
 * /books and are still asserted in RenderHostingTests - renaming the React route to
 * /books instead would have shadowed a server-rendered page that already exists.
 */
@Configuration
@Profile("render")
public class RenderSpaConfig implements WebMvcConfigurer {

    public static final String[] DOCUMENT_PATHS = {
        "/", "/shop/books", "/shop/books/new", "/shop/magazines",
        "/shop/boardgames", "/shop/boardgames/new",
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
