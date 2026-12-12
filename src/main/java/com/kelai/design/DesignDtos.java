package com.kelai.design;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class DesignDtos {
    public record GenerateRequest(
            @NotBlank @Size(max = 40) String category,
            @NotBlank @Size(max = 1500) String prompt) {}
    public record DesignResponse(String category, String conceptTitle, String conceptSummary,
                                  String designIdeas, String planningChecklist, String safetyNote) {}
}