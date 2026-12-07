package com.reseacess.api.user;

import com.reseacess.api.common.ResourceNotFoundException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserAccountRepository userAccountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenService jwtTokenService;

    public AuthService(
            AuthenticationManager authenticationManager,
            UserAccountRepository userAccountRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenService jwtTokenService
    ) {
        this.authenticationManager = authenticationManager;
        this.userAccountRepository = userAccountRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenService = jwtTokenService;
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                UsernamePasswordAuthenticationToken.unauthenticated(
                        request.email().trim(),
                        request.password()
                )
        );
        UserAccount account = (UserAccount) authentication.getPrincipal();
        return AuthResponse.from(account, jwtTokenService.issue(account));
    }

    public AuthResponse registerCustomer(RegisterCustomerRequest request) {
        UserAccount account = userAccountRepository.createCustomer(
                request.name(),
                request.email(),
                passwordEncoder.encode(request.password()),
                request.phone(),
                request.country()
        );
        return AuthResponse.from(account, jwtTokenService.issue(account));
    }

    public AuthResponse currentUser(String email) {
        UserAccount account = userAccountRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Compte introuvable."));
        return AuthResponse.from(account, null);
    }
}
