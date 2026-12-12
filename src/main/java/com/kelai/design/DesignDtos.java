package com.kelai.design;

public class DesignDtos {
    public record GenerateRequest(String category, String prompt) {}
    public record DesignResponse(String category, String conceptTitle, String conceptSummary,
                                  String designIdeas, String planningChecklist, String safetyNote) {}
}