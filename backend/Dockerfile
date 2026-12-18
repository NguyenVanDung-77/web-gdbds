
# =====================================================
# STAGE 1: BUILD BACKEND
# =====================================================

FROM maven:3.9.11-eclipse-temurin-17 AS build

WORKDIR /app

COPY pom.xml .

RUN mvn -B -DskipTests dependency:go-offline

COPY src ./src

RUN mvn -B -DskipTests clean package


# =====================================================
# STAGE 2: PRODUCTION RUNTIME
# =====================================================

FROM eclipse-temurin:22-jre-jammy

RUN apt-get update && apt-get upgrade -y --no-install-recommends && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# =====================================================
# CREATE NON-ROOT USER
# =====================================================

RUN groupadd --gid 10001 appgroup \
    && useradd \
        --uid 10001 \
        --gid 10001 \
        --no-create-home \
        --shell /usr/sbin/nologin \
        appuser

# =====================================================
# COPY APPLICATION
# =====================================================

COPY --from=build /app/target/*.jar /app/app.jar

# =====================================================
# UPLOAD DIRECTORY
# =====================================================

RUN mkdir -p /app/uploads \
    && chown appuser:appgroup /app/uploads \
    && chmod 750 /app/uploads \
    && chmod 644 /app/app.jar

# =====================================================
# PRODUCTION ENVIRONMENT
# =====================================================

ENV SPRING_PROFILES_ACTIVE=prod

ENV PORT=10000

ENV UPLOAD_DIR=/app/uploads

# =====================================================
# RUN AS NON-ROOT
# =====================================================

USER 10001:10001

EXPOSE 10000

# =====================================================
# START APPLICATION
# =====================================================

ENTRYPOINT ["java", \
    "-XX:MaxRAMPercentage=50.0", \
    "-XX:+ExitOnOutOfMemoryError", \
    "-Djava.awt.headless=true", \
    "-Dspring.devtools.restart.enabled=false", \
    "-jar", \
    "/app/app.jar"]
