package com.kelai.projects;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public final class ProjectDtos {
    private ProjectDtos(){}
    public record CreateProjectRequest(
        @NotBlank @Size(max=120) String title,
        @NotBlank @Size(max=40) String category,
        @NotBlank @Size(max=120) String location,
        @NotBlank @Size(max=2000) String brief
    ){}
    public record ProjectResponse(Long id,String title,String category,String location,String brief,LocalDateTime createdAt){}
}