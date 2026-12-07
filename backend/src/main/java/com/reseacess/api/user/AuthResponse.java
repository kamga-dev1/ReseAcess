package com.reseacess.api.user;

public record AuthResponse(
        String token,
        long id,
        String name,
        String email,
        String phone,
        String country,
        UserRole role
) {

    public static AuthResponse from(UserAccount account, String token) {
        return new AuthResponse(
                token,
                account.id(),
                account.fullName(),
                account.email(),
                account.phone(),
                account.country(),
                account.role()
        );
    }
}
