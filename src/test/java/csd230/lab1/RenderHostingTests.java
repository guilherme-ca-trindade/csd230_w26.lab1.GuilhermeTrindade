package csd230.lab1;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Lab 7: checks the render profile serves the React shell on the right paths without
 * swallowing the API, the MVC pages or missing assets.
 *
 * The signing value below is a public synthetic fixture scoped to this test only; it is
 * never a production fallback. The H2 overrides keep this test off any other database.
 */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:hostingtest;DB_CLOSE_DELAY=-1",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "app.jwt.secret=cHVibGljLXRlc3Qtb25seXB1YmxpYy10ZXN0LW9ubHlwdWJsaWMtdGVzdC1vbmx5"})
@ActiveProfiles("render")
@AutoConfigureMockMvc(print = org.springframework.boot.webmvc.test.autoconfigure.MockMvcPrint.NONE)
class RenderHostingTests {

    @Autowired
    MockMvc mvc;

    /** Every React route in App.jsx reaches index.html on a direct GET and on a refresh. */
    @Test
    void reactDocumentPathsForwardToIndex() throws Exception {
        for (String p : csd230.lab1.config.RenderSpaConfig.DOCUMENT_PATHS) {
            mvc.perform(get(p)).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
            mvc.perform(head(p)).andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
        }
        // the expired-session redirect carries a query string
        mvc.perform(get("/login").param("reauth", "true"))
                .andExpect(status().isOk()).andExpect(forwardedUrl("/index.html"));
    }

    /** The MVC pages still behave like MVC pages. */
    @Test
    void mvcPagesAreNotReplacedByTheShell() throws Exception {
        mvc.perform(get("/books"))
                .andExpect(status().is3xxRedirection())
                .andExpect(redirectedUrl("/login"));
    }

    /** This application protects every API read, so anonymous callers get 401, not HTML. */
    @Test
    void anonymousApiRequestsAreRefusedAndNeverReturnTheShell() throws Exception {
        mvc.perform(get("/api/rest/books")).andExpect(status().isUnauthorized())
                .andExpect(forwardedUrl(null));
        mvc.perform(get("/api/rest/boardgames")).andExpect(status().isUnauthorized());
        mvc.perform(post("/api/rest/books")).andExpect(status().isUnauthorized());
        mvc.perform(put("/api/rest/books/1")).andExpect(status().isUnauthorized());
        mvc.perform(delete("/api/rest/books/1")).andExpect(status().isUnauthorized());
    }

    /** A signed-in USER may read, but writing inventory stays ADMIN-only. */
    @Test
    void userMayReadInventoryButNotWriteIt() throws Exception {
        var asUser = user("user").roles("USER");
        mvc.perform(get("/api/rest/books").with(asUser)).andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("application/json"));
        mvc.perform(get("/api/rest/boardgames").with(asUser)).andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("application/json"));
        mvc.perform(put("/api/rest/books/1").with(asUser)
                        .contentType("application/json").content("{}"))
                .andExpect(status().isForbidden());
    }

    /** An unknown API path and a missing asset must not be answered with the shell. */
    @Test
    void unknownApisAndMissingAssetsAreNotTheShell() throws Exception {
        mvc.perform(get("/api/rest/does-not-exist")).andExpect(forwardedUrl(null));
        mvc.perform(get("/assets/does-not-exist.js")).andExpect(forwardedUrl(null));
        mvc.perform(get("/not-a-react-route")).andExpect(forwardedUrl(null));
    }

    /** The console is denied under render, whatever the public rules say elsewhere. */
    @Test
    void h2ConsoleIsDeniedOnHosting() throws Exception {
        mvc.perform(get("/h2-console")).andExpect(status().is(not(200)));
        mvc.perform(get("/h2-console/login.jsp")).andExpect(status().is(not(200)));
    }

    /** CSRF still guards the browser forms; only /api/rest is exempt. */
    @Test
    void mvcFormsStillRequireCsrf() throws Exception {
        mvc.perform(post("/books/add").param("title", "x")).andExpect(status().isForbidden());
    }
}
