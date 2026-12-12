package com.kelai.design;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/design")
public class DesignController {

    @PostMapping("/generate")
    public DesignDtos.DesignResponse generate(@RequestBody DesignDtos.GenerateRequest request,
                                               Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        if (request == null || request.category() == null || request.prompt() == null
                || request.prompt().isBlank() || request.prompt().length() > 1500) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Enter a design description of up to 1,500 characters.");
        }

        String category = request.category().trim();
        String prompt = request.prompt().trim();
        String ideas = switch (category.toLowerCase()) {
            case "building" -> "Explore a clear entrance, natural lighting, cross-ventilation, accessible circulation, practical storage and a sensible relationship between public and private spaces. Consider how the building sits on its site.";
            case "bridge" -> "Start with the site context, the route people need to cross, the surrounding landscape, accessibility, visual character and maintenance access. Compare conceptual bridge forms with a qualified bridge engineer.";
            case "road" -> "Consider how the route connects destinations, pedestrian and cyclist needs, drainage context, crossings, visibility, landscape impact and access for emergency services.";
            case "interior" -> "Explore the room layout, circulation, daylight, ventilation, storage, durable finishes, accessibility and a consistent material palette.";
            default -> "Clarify the purpose, users, site context, accessibility, environmental impact, maintenance needs and how people will safely move through the proposed space.";
        };

        String checklist = "1. Confirm the site location, boundaries and local planning rules.\n"
                + "2. Record user needs, accessibility and environmental considerations.\n"
                + "3. Ask a registered local architect or relevant engineer to develop and review the design.\n"
                + "4. Obtain required approvals before any construction work.";
        return new DesignDtos.DesignResponse(category,
                "Concept: " + category + " design",
                "A preliminary concept based on your brief: " + prompt,
                ideas,
                checklist,
                "This is an early-stage idea generator, not an AI-trained design engine, approved drawing, structural calculation or construction instruction. A qualified local professional must assess site conditions, codes and safety.");
    }
}