package com.mducdelivery.staff;

import java.util.UUID;

public record StaffIdentity(UUID id, String displayName, String role, String serviceArea) {
}
