export {};

// نوع الأدوار المخزّنة في publicMetadata (من لا يملك role يُعامَل كسائح)
declare global {
  interface CustomJwtSessionClaims {
    metadata: { role?: "provider" | "admin" };
  }
}