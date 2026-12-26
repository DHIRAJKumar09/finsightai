package com.example.demo.identity.service;

import com.example.demo.identity.dto.RegisterRequest;
import com.example.demo.identity.dto.RegisterResponse;
import com.example.demo.identity.entity.Role;
import com.example.demo.identity.entity.UserAccount;
import com.example.demo.identity.repository.RoleRepository;
import com.example.demo.identity.repository.UserAccountRepository;
import com.example.demo.organization.entity.Organization;
import com.example.demo.organization.entity.OrganizationMember;
import com.example.demo.organization.repository.OrganizationRepository;
import com.example.demo.organization.repository.OrganizationMemberRepository;

import java.util.Locale;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RegistrationService {

    private final UserAccountRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final RoleRepository roleRepository;
    private final OrganizationMemberRepository memberRepository;
    private final PasswordEncoder passwordEncoder;

    public RegistrationService(
            UserAccountRepository userRepository,
            OrganizationRepository organizationRepository,
            RoleRepository roleRepository,
            OrganizationMemberRepository memberRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.organizationRepository = organizationRepository;
        this.roleRepository = roleRepository;
        this.memberRepository = memberRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {

        String email = request.email()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Unable to register with supplied details"
            );
        }

        Role ownerRole = roleRepository.findByCode("OWNER")
                .orElseThrow(() ->
                    new IllegalStateException("Owner role is missing"));

        String passwordHash = passwordEncoder.encode(
                request.password()
        );

        UserAccount user = new UserAccount(
                request.fullName().trim(),
                email,
                passwordHash
        );

        try {
            user = userRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Unable to register with supplied details"
            );
        }

        Organization organization = new Organization(
                request.organizationName().trim(),
                "INR"
        );

        organization = organizationRepository.save(organization);

        OrganizationMember member = new OrganizationMember(
                organization,
                user,
                ownerRole
        );

        memberRepository.save(member);

        return new RegisterResponse(
                user.getId(),
                organization.getId(),
                user.getFullName(),
                user.getEmail(),
                organization.getName(),
                ownerRole.getCode(),
                "REGISTERED"
        );
    }
}
