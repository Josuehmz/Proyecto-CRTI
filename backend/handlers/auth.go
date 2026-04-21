package handlers

import (
	"net/http"
	"time"

	"delcampo/db"
	"delcampo/middleware"
	"delcampo/models"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

func Register(c *gin.Context) {
	var body struct {
		Name     string `json:"name" binding:"required"`
		Email    string `json:"email" binding:"required"`
		Password string `json:"password" binding:"required"`
		Role     string `json:"role"`
		Phone    string `json:"phone"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Nombre, email y contraseña son requeridos"})
		return
	}
	if body.Role == "" {
		body.Role = "client"
	}
	if body.Role != "client" && body.Role != "producer" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Rol inválido"})
		return
	}
	hash, _ := bcrypt.GenerateFromPassword([]byte(body.Password), 10)
	res, err := db.DB.Exec(
		"INSERT INTO users (name, email, password_hash, role, phone) VALUES (?, ?, ?, ?, ?)",
		body.Name, body.Email, string(hash), body.Role, nullStr(body.Phone),
	)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "El email ya está registrado"})
		return
	}
	userID, _ := res.LastInsertId()
	if body.Role == "producer" {
		db.DB.Exec("INSERT INTO farmer_profiles (user_id) VALUES (?)", userID)
	}
	token := generateToken(userID, body.Email, body.Role, body.Name)
	c.JSON(http.StatusCreated, gin.H{
		"user":  gin.H{"id": userID, "name": body.Name, "email": body.Email, "role": body.Role},
		"token": token,
	})
}

func Login(c *gin.Context) {
	var body struct {
		Email    string `json:"email" binding:"required"`
		Password string `json:"password" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Email y contraseña son requeridos"})
		return
	}
	var user struct {
		ID           int64
		Name         string
		Email        string
		Role         string
		Phone        models.NullString
		PasswordHash string
	}
	row := db.DB.QueryRow("SELECT id, name, email, role, phone, password_hash FROM users WHERE email = ?", body.Email)
	if err := row.Scan(&user.ID, &user.Name, &user.Email, &user.Role, &user.Phone, &user.PasswordHash); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Credenciales inválidas"})
		return
	}
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(body.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Credenciales inválidas"})
		return
	}
	token := generateToken(user.ID, user.Email, user.Role, user.Name)
	c.JSON(http.StatusOK, gin.H{
		"user":  gin.H{"id": user.ID, "name": user.Name, "email": user.Email, "role": user.Role, "phone": user.Phone},
		"token": token,
	})
}

func Me(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	var user struct {
		ID    int64
		Name  string
		Email string
		Role  string
		Phone models.NullString
	}
	db.DB.QueryRow("SELECT id, name, email, role, phone FROM users WHERE id = ?", claims.ID).
		Scan(&user.ID, &user.Name, &user.Email, &user.Role, &user.Phone)
	c.JSON(http.StatusOK, gin.H{"id": user.ID, "name": user.Name, "email": user.Email, "role": user.Role, "phone": user.Phone})
}

func generateToken(id int64, email, role, name string) string {
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"id":    id,
		"email": email,
		"role":  role,
		"name":  name,
		"exp":   time.Now().Add(7 * 24 * time.Hour).Unix(),
	})
	signed, _ := token.SignedString([]byte(middleware.JWTSecret))
	return signed
}

func nullStr(s string) interface{} {
	if s == "" {
		return nil
	}
	return s
}
