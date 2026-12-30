package com.springbites.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {

    @Email(message = "Enter a valid email")
    @NotBlank(message = "Email is required")
    @Size(max = 255, message = "Email is too long")
    private String email;

    // BCrypt only reads the first 72 bytes, so longer passwords are refused
    @NotBlank(message = "Password is required")
    @Size(min = 8, max = 72, message = "Password must be 8 to 72 characters")
    private String password;
}
