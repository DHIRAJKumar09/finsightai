# Stage 1: Build Spring Boot application
FROM eclipse-temurin:21-jdk-jammy AS builder

WORKDIR /app

COPY apps/core-service/.mvn/ .mvn/
COPY apps/core-service/mvnw ./mvnw
COPY apps/core-service/pom.xml ./pom.xml

RUN sed -i 's/\r$//' mvnw && chmod +x mvnw

COPY apps/core-service/src/ src/

RUN ./mvnw -B clean package -DskipTests

# Stage 2: Production runtime
FROM eclipse-temurin:21-jre-jammy AS runtime

WORKDIR /app

COPY --from=builder /app/target/core-service-0.0.1-SNAPSHOT.jar app.jar

RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

USER 10001:10001

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]

