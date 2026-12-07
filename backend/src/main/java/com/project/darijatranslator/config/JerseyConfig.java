package com.project.darijatranslator.config;

import com.project.darijatranslator.filter.AuthenticationFilter;
import com.project.darijatranslator.filter.CorsFilter;
import com.project.darijatranslator.resource.TranslatorResource;
import org.glassfish.jersey.server.ResourceConfig;
import org.springframework.context.annotation.Configuration;

@Configuration
public class JerseyConfig extends ResourceConfig {
    public JerseyConfig() {
        register(TranslatorResource.class);
        register(AuthenticationFilter.class);
        register(CorsFilter.class);
    }
}