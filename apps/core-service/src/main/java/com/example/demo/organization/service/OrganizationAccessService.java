
package com.example.demo.organization.service;

import java.util.Objects;
import java.util.UUID;

import com.example.demo.organization.dto.OrganizationAccessResponse;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class OrganizationAccessService {

    private final JdbcTemplate jdbcTemplate;

    public OrganizationAccessService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private record AccessRow(
        UUID organizationId,
        String organizationName,
        String currency,
        String role,
        String permission
    ) {}

    @Transactional(readOnly = true)
    public OrganizationAccessResponse getContext(
        UUID userId,
        UUID organizationId
    ) {

        String sql = """
            SELECT
                o.id AS organization_id,
                o.name AS organization_name,
                o.currency,
                r.code AS role_code,
                p.code AS permission_code
            FROM organization_members m
            JOIN users u ON u.id = m.user_id
            JOIN organizations o ON o.id = m.organization_id
            JOIN roles r ON r.id = m.role_id
            LEFT JOIN role_permissions rp ON rp.role_id = r.id
            LEFT JOIN permissions p ON p.id = rp.permission_id
            WHERE m.user_id = ?
              AND m.organization_id = ?
              AND m.status = 'ACTIVE'
              AND u.is_active = TRUE
              AND o.is_active = TRUE
            ORDER BY p.code
            """;

        var rows = jdbcTemplate.query(
            sql,
            (rs, rowNum) -> new AccessRow(
                rs.getObject("organization_id", UUID.class),
                rs.getString("organization_name"),
                rs.getString("currency"),
                rs.getString("role_code"),
                rs.getString("permission_code")
            ),
            userId,
            organizationId
        );

        if (rows.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Organization access denied"
            );
        }

        var first = rows.get(0);

        var permissions = rows.stream()
            .map(AccessRow::permission)
            .filter(Objects::nonNull)
            .distinct()
            .toList();

        return new OrganizationAccessResponse(
            first.organizationId(),
            first.organizationName(),
            first.currency(),
            first.role(),
            permissions
        );
    }

    @Transactional(readOnly = true)
    public void requirePermission(
        UUID userId,
        UUID organizationId,
        String requiredPermission
    ) {

        var context = getContext(userId, organizationId);

        if (!context.permissions().contains(requiredPermission)) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Insufficient permissions"
            );
        }
    }
}
