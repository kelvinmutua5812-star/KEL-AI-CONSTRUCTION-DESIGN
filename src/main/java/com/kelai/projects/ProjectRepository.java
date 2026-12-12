package com.kelai.projects;

import com.kelai.auth.AppUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<ConstructionProject,Long> {
    List<ConstructionProject> findAllByOwnerOrderByCreatedAtDesc(AppUser owner);
    Optional<ConstructionProject> findByIdAndOwner(Long id,AppUser owner);
}