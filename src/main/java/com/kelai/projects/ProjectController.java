package com.kelai.projects;

import com.kelai.auth.AppUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    private final ProjectRepository projects;
    public ProjectController(ProjectRepository projects){this.projects=projects;}

    @GetMapping
    public List<ProjectDtos.ProjectResponse> list(Authentication authentication){
        AppUser owner=(AppUser)authentication.getPrincipal();
        return projects.findAllByOwnerOrderByCreatedAtDesc(owner).stream().map(this::toResponse).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectDtos.ProjectResponse create(@Valid @RequestBody ProjectDtos.CreateProjectRequest request,Authentication authentication){
        AppUser owner=(AppUser)authentication.getPrincipal();
        ConstructionProject project=new ConstructionProject(request.title().trim(),request.category().trim(),
            request.location().trim(),request.brief().trim(),owner);
        return toResponse(projects.save(project));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id,Authentication authentication){
        AppUser owner=(AppUser)authentication.getPrincipal();
        ConstructionProject project=projects.findByIdAndOwner(id,owner)
            .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Project not found"));
        projects.delete(project);
    }

    private ProjectDtos.ProjectResponse toResponse(ConstructionProject p){
        return new ProjectDtos.ProjectResponse(p.getId(),p.getTitle(),p.getCategory(),p.getLocation(),p.getBrief(),p.getCreatedAt());
    }
}