package com.forum.config;

import java.util.ArrayList;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.cors")
public record CorsProperties(List<String> allowedOrigins) {

    public String[] allowedOriginsArray() {
        List<String> origins =
                allowedOrigins == null || allowedOrigins.isEmpty()
                        ? List.of("http://localhost:5173", "http://127.0.0.1:5173")
                        : new ArrayList<>(allowedOrigins);
        return origins.toArray(String[]::new);
    }
}
