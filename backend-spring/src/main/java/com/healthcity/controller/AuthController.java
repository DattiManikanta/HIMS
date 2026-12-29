package com.healthcity.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.sql.DataSource;
import java.sql.*;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @Autowired
    private DataSource dataSource;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody(required = false) Map<String, Object> body) {
        Map<String, Object> resp = new LinkedHashMap<>();
        String username = body != null && body.get("username") != null ? body.get("username").toString().trim() : "";
        String password = body != null && body.get("password") != null ? body.get("password").toString() : "";

        if (username.isEmpty() || password.isEmpty()) {
            resp.put("success", false);
            resp.put("user_exists", false);
            resp.put("message", "Username and password are required.");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(resp);
        }

        // 1. Try MySQL Database first
        try (Connection conn = dataSource.getConnection()) {
            if (conn.isValid(3)) {
                String query = "SELECT id, username, password, role, role_name, full_name, email, department, is_active FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1";
                try (PreparedStatement ps = conn.prepareStatement(query)) {
                    ps.setString(1, username);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (!rs.next()) {
                            resp.put("success", false);
                            resp.put("user_exists", false);
                            resp.put("source", "mysql_database");
                            resp.put("message", "Invalid username or password. User not found in database.");
                            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(resp);
                        }

                        boolean isActive = rs.getInt("is_active") == 1;
                        if (!isActive) {
                            resp.put("success", false);
                            resp.put("user_exists", true);
                            resp.put("source", "mysql_database");
                            resp.put("message", "User account '" + username + "' is inactive.");
                            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(resp);
                        }

                        String dbPassword = rs.getString("password");
                        if (dbPassword == null || !password.equals(dbPassword)) {
                            resp.put("success", false);
                            resp.put("user_exists", true);
                            resp.put("source", "mysql_database");
                            resp.put("message", "Invalid username or password.");
                            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(resp);
                        }

                        String dbRole = rs.getString("role") != null ? rs.getString("role") : "admin";
                        Map<String, Object> userObj = new LinkedHashMap<>();
                        userObj.put("id", "HIMS-" + dbRole.toUpperCase() + "-" + String.format("%02d", rs.getInt("id")));
                        userObj.put("username", rs.getString("username"));
                        userObj.put("role", dbRole);
                        userObj.put("roleName", rs.getString("role_name"));
                        userObj.put("name", rs.getString("full_name") != null ? rs.getString("full_name") : rs.getString("username"));
                        userObj.put("email", rs.getString("email"));
                        userObj.put("department", rs.getString("department"));

                        resp.put("success", true);
                        resp.put("user_exists", true);
                        resp.put("source", "mysql_database");
                        resp.put("message", "Login successful.");
                        resp.put("user", userObj);
                        return ResponseEntity.ok(resp);
                    }
                }
            }
        } catch (Exception e) {
            logger.warn("Database unavailable during login, checking temporary default admin credentials: {}", e.getMessage());
        }

        // 2. Temporary default fallback while database is offline (admin / atri)
        if ("admin".equalsIgnoreCase(username) && "atri".equals(password)) {
            Map<String, Object> userObj = new LinkedHashMap<>();
            userObj.put("id", "HIMS-ADMIN-01");
            userObj.put("username", "admin");
            userObj.put("role", "admin");
            userObj.put("roleName", "System Administrator");
            userObj.put("name", "System Administrator");
            userObj.put("email", "admin@healthcity.com");
            userObj.put("department", "INDUS HEALTH CITY HIMS");

            resp.put("success", true);
            resp.put("user_exists", true);
            resp.put("source", "temporary_default");
            resp.put("message", "Login successful (temporary default while database is offline).");
            resp.put("user", userObj);
            return ResponseEntity.ok(resp);
        }

        resp.put("success", false);
        resp.put("user_exists", "admin".equalsIgnoreCase(username));
        resp.put("source", "temporary_default");
        resp.put("message", "Invalid username or password (database is offline; use admin / atri).");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(resp);
    }

    @GetMapping("/check-user")
    public ResponseEntity<Map<String, Object>> checkUser(@RequestParam(value = "username", defaultValue = "") String username) {
        Map<String, Object> resp = new LinkedHashMap<>();
        String cleanUser = username.trim();
        if (cleanUser.isEmpty()) {
            resp.put("exists", false);
            resp.put("message", "Username is required.");
            return ResponseEntity.badRequest().body(resp);
        }

        try (Connection conn = dataSource.getConnection()) {
            if (conn.isValid(3)) {
                try (PreparedStatement ps = conn.prepareStatement("SELECT username, role FROM users WHERE LOWER(username) = LOWER(?) LIMIT 1")) {
                    ps.setString(1, cleanUser);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) {
                            resp.put("exists", true);
                            resp.put("username", rs.getString("username"));
                            resp.put("role", rs.getString("role"));
                            resp.put("source", "mysql_database");
                            return ResponseEntity.ok(resp);
                        }
                        resp.put("exists", false);
                        resp.put("source", "mysql_database");
                        return ResponseEntity.ok(resp);
                    }
                }
            }
        } catch (Exception ignored) {
        }

        boolean isDefaultAdmin = "admin".equalsIgnoreCase(cleanUser);
        resp.put("exists", isDefaultAdmin);
        if (isDefaultAdmin) {
            resp.put("username", "admin");
            resp.put("role", "admin");
        }
        resp.put("source", "temporary_default");
        return ResponseEntity.ok(resp);
    }
}
