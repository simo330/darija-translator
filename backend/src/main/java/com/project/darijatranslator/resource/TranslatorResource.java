package com.project.darijatranslator.resource;

import com.project.darijatranslator.model.TranslationRequest;
import com.project.darijatranslator.model.TranslationResponse;
import com.project.darijatranslator.service.GeminiTranslationService;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@Path("/translator")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class TranslatorResource {

    @Autowired
    private GeminiTranslationService translationService;

    @POST
    @Path("/translate")
    public Response translate(TranslationRequest request) {
        if (request == null || request.getText() == null || request.getText().isBlank()) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(Map.of("error", "Text to translate is required."))
                    .build();
        }

        try {
            String darija = translationService.translateToDarija(request.getText(), request.getSourceLang());
            TranslationResponse response = new TranslationResponse(request.getText(), darija);
            return Response.ok(response).build();
        } catch (Exception e) {
            String message = e.getMessage() != null ? e.getMessage() : "Translation failed";
            return Response.status(Response.Status.BAD_GATEWAY)
                    .entity(Map.of("error", message))
                    .build();
        }
    }
}
