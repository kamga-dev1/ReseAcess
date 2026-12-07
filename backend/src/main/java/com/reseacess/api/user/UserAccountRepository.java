package com.reseacess.api.user;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class UserAccountRepository {

    private final JdbcTemplate jdbcTemplate;

    public UserAccountRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Optional<UserAccount> findByEmail(String email) {
        List<UserAccount> matches = jdbcTemplate.query("""
                SELECT id, full_name, email, password_hash, phone, country, role, enabled
                FROM user_accounts
                WHERE email = ?
                """,
                this::mapUser,
                normalizeEmail(email)
        );
        return matches.stream().findFirst();
    }

    public UserAccount createCustomer(
            String fullName,
            String email,
            String passwordHash,
            String phone,
            String country
    ) {
        jdbcTemplate.update("""
                INSERT INTO user_accounts (full_name, email, password_hash, phone, country, role)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                fullName.trim(),
                normalizeEmail(email),
                passwordHash,
                phone.trim(),
                country.trim(),
                UserRole.CUSTOMER.name()
        );
        return findByEmail(email).orElseThrow(() -> new IllegalStateException("Le compte créé est introuvable."));
    }

    public void createAdminIfMissing(String fullName, String email, String passwordHash) {
        String normalizedEmail = normalizeEmail(email);
        Optional<UserAccount> existing = findByEmail(normalizedEmail);
        if (existing.isPresent()) {
            if (existing.get().role() != UserRole.ADMIN) {
                throw new IllegalStateException("L’adresse de l’administrateur initial est déjà associée à un compte client.");
            }
            return;
        }

        jdbcTemplate.update("""
                INSERT INTO user_accounts (full_name, email, password_hash, role)
                VALUES (?, ?, ?, ?)
                """,
                fullName.trim(),
                normalizedEmail,
                passwordHash,
                UserRole.ADMIN.name()
        );
    }

    private UserAccount mapUser(ResultSet resultSet, int rowNumber) throws SQLException {
        return new UserAccount(
                resultSet.getLong("id"),
                resultSet.getString("full_name"),
                resultSet.getString("email"),
                resultSet.getString("password_hash"),
                resultSet.getString("phone"),
                resultSet.getString("country"),
                UserRole.valueOf(resultSet.getString("role")),
                resultSet.getBoolean("enabled")
        );
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
