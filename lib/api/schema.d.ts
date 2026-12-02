/**
 * ⚠️ GENERATED FILE: do not edit by hand.
 *
 *   npm run api:generate
 *
 * runs openapi-typescript against the .NET Swagger document
 * (API_SCHEMA_URL, default http://localhost:5000/swagger/v1/swagger.json)
 * and overwrites this file. CI regenerates it and fails if the committed copy
 * differs (`git diff --exit-code lib/api/schema.d.ts`), so a backend change
 * that breaks the frontend is caught in the pull request, not in production.
 *
 * The excerpt below shows the shape openapi-typescript produces, so the rest
 * of the code compiles before the first real generation.
 */

export interface paths {
  "/users": {
    get: operations["Users_List"];
    post: operations["Users_Create"];
  };
  "/users/{id}": {
    get: operations["Users_Get"];
    patch: operations["Users_Update"];
    delete: operations["Users_Delete"];
  };
  "/fields": {
    get: operations["Fields_List"];
    post: operations["Fields_Create"];
  };
}

export interface components {
  schemas: {
    UserDto: {
      id: string;
      name: string;
      email: string;
      /** @enum {string} */
      role: "viewer" | "editor" | "manager" | "admin";
      department: string;
      isFavorite: boolean;
      /** Format: date-time */
      createdAt: string;
      /** Format: date-time */
      lastSeenAt: string | null;
    };
    UpdateUserDto: {
      role?: components["schemas"]["UserDto"]["role"];
      name?: string;
    };
    FieldDto: { id: number; name: string; company: string[] };
    CreateFieldDto: { name: string };
    PaginationMeta: { page: number; pageSize: number; totalCount: number; totalPages: number };
    ValidationProblemDetails: {
      type?: string;
      title?: string;
      status?: number;
      errors: { [key: string]: string[] };
      traceId?: string;
    };
    UserDtoListApiResponse: {
      success: boolean;
      data: components["schemas"]["UserDto"][] | null;
      message?: string;
      meta?: components["schemas"]["PaginationMeta"];
    };
    UserDtoApiResponse: { success: boolean; data: components["schemas"]["UserDto"] | null; message?: string };
    FieldDtoListApiResponse: { success: boolean; data: components["schemas"]["FieldDto"][] | null; message?: string };
    FieldDtoApiResponse: { success: boolean; data: components["schemas"]["FieldDto"] | null; message?: string };
  };
}

export interface operations {
  Users_List: {
    parameters: {
      query?: { q?: string; role?: string; sort?: string; page?: number; pageSize?: number };
      header?: { "api-version"?: string };
    };
    responses: {
      200: { content: { "application/json": components["schemas"]["UserDtoListApiResponse"] } };
    };
  };
  Users_Create: {
    requestBody: { content: { "application/json": components["schemas"]["UpdateUserDto"] } };
    responses: {
      201: { content: { "application/json": components["schemas"]["UserDtoApiResponse"] } };
      422: { content: { "application/problem+json": components["schemas"]["ValidationProblemDetails"] } };
    };
  };
  Users_Get: {
    parameters: { path: { id: string } };
    responses: {
      200: { content: { "application/json": components["schemas"]["UserDtoApiResponse"] } };
      404: { content: never };
    };
  };
  Users_Update: {
    parameters: { path: { id: string } };
    requestBody: { content: { "application/json": components["schemas"]["UpdateUserDto"] } };
    responses: {
      200: { content: { "application/json": components["schemas"]["UserDtoApiResponse"] } };
      422: { content: { "application/problem+json": components["schemas"]["ValidationProblemDetails"] } };
    };
  };
  Users_Delete: {
    parameters: { path: { id: string } };
    responses: { 204: { content: never } };
  };
  Fields_List: {
    responses: { 200: { content: { "application/json": components["schemas"]["FieldDtoListApiResponse"] } } };
  };
  Fields_Create: {
    requestBody: { content: { "application/json": components["schemas"]["CreateFieldDto"] } };
    responses: {
      201: { content: { "application/json": components["schemas"]["FieldDtoApiResponse"] } };
      422: { content: { "application/problem+json": components["schemas"]["ValidationProblemDetails"] } };
    };
  };
}

export type Schemas = components["schemas"];
