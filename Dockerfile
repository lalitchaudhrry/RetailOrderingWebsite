# 1. Build the React app
FROM node:22-alpine AS frontend
WORKDIR /app
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# 2. Put it inside the Spring Boot app and build one jar
FROM maven:3.9-eclipse-temurin-17 AS backend
WORKDIR /app
COPY pom.xml ./
RUN mvn -q dependency:go-offline
COPY src ./src
COPY --from=frontend /app/dist ./src/main/resources/static
RUN mvn -q package -DskipTests

# 3. Small image with only Java and the jar
FROM eclipse-temurin:17-jre-alpine
RUN adduser -D app
USER app
COPY --from=backend /app/target/*.jar /app.jar
EXPOSE 8089
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60", "-jar", "/app.jar"]
