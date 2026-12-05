# Node builds React; Spring serves the compiled output.
FROM node:22.23.2-bookworm-slim AS frontend
WORKDIR /ui
COPY frontend/package.json frontend/package-lock.json ./
RUN npm install --global npm@10.9.8 && npm ci
COPY frontend/ ./
RUN npm run build

FROM eclipse-temurin:26-jdk-noble AS build
WORKDIR /app
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw
COPY src/ src/
# Merge dist into Spring resources; do not delete existing assets/templates.
COPY --from=frontend /ui/dist/ src/main/resources/static/
# Packaging only. The separate verification gate runs tests with H2.
RUN ./mvnw -B -DskipTests package && cp target/*.jar /app/application.jar

FROM eclipse-temurin:26-jre-noble AS runtime
WORKDIR /app
COPY --from=build /app/application.jar ./application.jar
ENV SPRING_PROFILES_ACTIVE=render
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/application.jar"]
