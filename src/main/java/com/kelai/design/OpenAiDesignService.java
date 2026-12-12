package com.kelai.design;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Map;

@Service
public class OpenAiDesignService {
    private final RestClient restClient = RestClient.create();

    @Value("${app.openai.api-key:}")
    private String apiKey;

    @Value("${app.openai.model:gpt-6.2-astra}")
    private String model;

    public String generate(String category, String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new AiNotConfiguredException("AI is not configured yet. Set the OPENAI_API_KEY environment variable on the server.");
        }

        String instructions = """
                You are the concept-planning assistant inside KEL AI CONSTRUCTION DESIGN.
                Produce a clear, useful early-stage design concept for the requested category.
                Organise the response with these headings: Concept overview, Design directions,
                Questions to resolve, and Next steps.
                Discuss appearance, intended use, accessibility, sustainability, site context,
                circulation and user needs where relevant.
                Do not provide structural calculations, load capacities, foundation specifications,
                construction sequences, code-compliance claims, or dimensions that could be mistaken
                for verified engineering. Never claim the design is safe or approved.
                State that a registered local architect or qualified engineer must review all real
                projects and confirm applicable standards and approvals.
                If important site information is missing, clearly list it as a question.
                """;

        Map<String, Object> body = Map.of(
                "model", model,
                "instructions", instructions,
                "input", "Design category: " + category + "\nUser brief: " + prompt,
                "max_output_tokens", 900
        );

        try {
            JsonNode response = restClient.post()
                    .uri("https://api.openai.com/v1/responses")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(JsonNode.class);

            if (response == null) {
                throw new AiServiceException("The AI service returned an empty response.");
            }

            StringBuilder output = new StringBuilder();
            JsonNode items = response.path("output");
            for (JsonNode item : items) {
                if ("message".equals(item.path("type").asText())) {
                    for (JsonNode part : item.path("content")) {
                        if ("output_text".equals(part.path("type").asText())) {
                            if (!output.isEmpty()) output.append("\n");
                            output.append(part.path("text").asText(""));
                        }
                    }
                }
            }
            if (output.isEmpty()) {
                throw new AiServiceException("The AI service did not return text. Please try again.");
            }
            return output.toString();
        } catch (RestClientException ex) {
            throw new AiServiceException("The AI service could not complete the request. Check the server configuration and try again.");
        }
    }

    public static class AiNotConfiguredException extends RuntimeException {
        public AiNotConfiguredException(String message) { super(message); }
    }

    public static class AiServiceException extends RuntimeException {
        public AiServiceException(String message) { super(message); }
    }
}