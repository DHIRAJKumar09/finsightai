package com.example.demo.organization.repository;

import com.example.demo.organization.entity.OrganizationMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OrganizationMemberRepository
        extends JpaRepository<OrganizationMember, UUID> {

    Optional<OrganizationMember> findByOrganization_IdAndUser_Id(
            UUID organizationId,
            UUID userId);

    List<OrganizationMember> findByUser_Id(UUID userId);
}
