package com.kelai.projects;

import com.kelai.auth.AppUser;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name="construction_projects")
public class ConstructionProject {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(nullable=false,length=120) private String title;
    @Column(nullable=false,length=40) private String category;
    @Column(nullable=false,length=120) private String location;
    @Column(nullable=false,length=2000) private String brief;
    @Column(nullable=false) private LocalDateTime createdAt;
    @ManyToOne(fetch=FetchType.LAZY,optional=false)
    @JoinColumn(name="owner_id",nullable=false) private AppUser owner;

    protected ConstructionProject() {}
    public ConstructionProject(String title,String category,String location,String brief,AppUser owner) {
        this.title=title; this.category=category; this.location=location; this.brief=brief;
        this.owner=owner; this.createdAt=LocalDateTime.now();
    }
    public Long getId(){return id;}
    public String getTitle(){return title;}
    public String getCategory(){return category;}
    public String getLocation(){return location;}
    public String getBrief(){return brief;}
    public LocalDateTime getCreatedAt(){return createdAt;}
}