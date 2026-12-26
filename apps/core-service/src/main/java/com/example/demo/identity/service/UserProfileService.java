package com.example.demo.identity.service;

import java.util.UUID;

import com.example.demo.identity.dto.UserProfileResponse;
import com.example.demo.identity.repository.UserAccountRepository;
import com.example.demo.organization.repository.OrganizationMemberRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserProfileService {

    private final UserAccountRepository userRepository;
    private final OrganizationMemberRepository memberRepository;

    public UserProfileService(
        UserAccountRepository userRepository,
        OrganizationMemberRepository memberRepository
    ) {
        this.userRepository = userRepository;
        this.memberRepository = memberRepository;
    }

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile(UUID userId) {

        var user = userRepository.findById(userId)
            .filter(account -> account.isActive())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "User account unavailable"
            ));

        var organizations = memberRepository
            .findByUser_Id(userId)
            .stream()
            .filter(member ->
                "ACTIVE".equals(member.getStatus().name())
            )
            .filter(member ->
                member.getOrganization().isActive()
            )
            .map(member ->
                new UserProfileResponse.OrganizationContext(
                    member.getOrganization().getId(),
                    member.getOrganization().getName(),
                    member.getOrganization().getCurrency(),
                    member.getRole().getCode()
                )
            )
            .toList();

        return new UserProfileResponse(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            organizations
        );
    }
}
