package com.kelai.design;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/design")
public class DesignController {
    private final OpenAiDesignService aiDesignService;

    public DesignController(OpenAiDesignService aiDesignService) {
        this.aiDesignService = aiDesignService;
    }

    @PostMapping("/generate")
    public DesignDtos.DesignResponse generate(@Valid @RequestBody DesignDtos.GenerateRequest request,
                                               Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        String category = request.category().trim();
        if (!category.matches("(?i)building|bridge|road|interior|other")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose a supported design category.");
        }

        String generated = aiDesignService.generate(category, request.prompt().trim());
        String checklist = "1. Confirm site boundaries, location and local planning requirements.\n"
                + "2. Gather user needs, accessibility and environmental information.\n"
                + "3. Have a registered local architect or qualified engineer review and develop the concept.\n"
                + "4. Obtain required approvals before construction.";
        return new DesignDtos.DesignResponse(category,
                "AI concept: " + category,
                "An AI-generated preliminary concept based on your brief.",
                generated,
                checklist,
                "AI output is not an approved drawing, structural calculation or proof of safety. A qualified local professional must verify site conditions, applicable standards and all technical decisions.");
    }

    @ExceptionHandler(OpenAiDesignService.AiNotConfiguredException.class)
    @ResponseStatus(HttpStatus.SERVICE_UNAVAILABLE)
    public java.util.Map<String, String> notConfigured(RuntimeException ex) {
        return java.util.Map.of("message", ex.getMessage());
    }

    @ExceptionHandler(OpenAiDesignService.AiServiceException.class)
    @ResponseStatus(HttpStatus.BAD_GATEWAY)
    public java.util.Map<String, String> aiFailure(RuntimeException ex) {
        return java.util.Map.of("message", ex.getMessage());
    }
}