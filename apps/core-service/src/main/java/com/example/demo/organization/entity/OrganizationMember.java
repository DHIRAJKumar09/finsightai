package com.example.demo.organization.entity;

import com.example.demo.common.entity.BaseEntity;
import com.example.demo.identity.entity.Role;
import com.example.demo.identity.entity.UserAccount;
import jakarta.persistence.*;

@Entity
@Table(name = "organization_members")
public class OrganizationMember extends BaseEntity {

    public enum MembershipStatus {
        ACTIVE,
        INVITED,
        SUSPENDED
    }

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "organization_id", nullable = false)
    private Organization organization;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserAccount user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MembershipStatus status = MembershipStatus.ACTIVE;

    protected OrganizationMember() {
    }

    public OrganizationMember(
            Organization organization,
            UserAccount user,
            Role role) {

        this.organization = organization;
        this.user = user;
        this.role = role;
    }

    public Organization getOrganization() {
        return organization;
    }

    public UserAccount getUser() {
        return user;
    }

    public Role getRole() {
        return role;
    }

    public MembershipStatus getStatus() {
        return status;
    }
}
