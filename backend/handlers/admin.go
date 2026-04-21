package handlers

import (
	"net/http"

	"delcampo/db"

	"github.com/gin-gonic/gin"
)

func GetAllUsers(c *gin.Context) {
	rows, _ := db.DB.Query("SELECT id, name, email, role, phone, created_at FROM users ORDER BY created_at DESC")
	defer rows.Close()
	var users []map[string]interface{}
	for rows.Next() {
		var id int64
		var name, email, role, createdAt string
		var phone NullString
		rows.Scan(&id, &name, &email, &role, &phone, &createdAt)
		users = append(users, map[string]interface{}{
			"id": id, "name": name, "email": email, "role": role, "phone": phone, "created_at": createdAt,
		})
	}
	if users == nil {
		users = []map[string]interface{}{}
	}
	c.JSON(http.StatusOK, users)
}

type NullString = interface{}

func UpdateUserRole(c *gin.Context) {
	var body struct {
		Role string `json:"role" binding:"required"`
	}
	if err := c.ShouldBindJSON(&body); err != nil || (body.Role != "admin" && body.Role != "producer" && body.Role != "client") {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Rol inválido"})
		return
	}
	db.DB.Exec("UPDATE users SET role = ? WHERE id = ?", body.Role, c.Param("id"))
	if body.Role == "producer" {
		var exists int
		db.DB.QueryRow("SELECT COUNT(*) FROM farmer_profiles WHERE user_id = ?", c.Param("id")).Scan(&exists)
		if exists == 0 {
			db.DB.Exec("INSERT INTO farmer_profiles (user_id) VALUES (?)", c.Param("id"))
		}
	}
	c.JSON(http.StatusOK, gin.H{"message": "Rol actualizado"})
}

func DeleteUser(c *gin.Context) {
	db.DB.Exec("DELETE FROM users WHERE id = ?", c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Usuario eliminado"})
}

func GetAllProductsAdmin(c *gin.Context) {
	rows, _ := db.DB.Query(`
		SELECT p.id, p.producer_id, p.name, p.price, p.stock, p.unit, p.origin_region, p.is_active, p.created_at, u.name
		FROM products p JOIN users u ON p.producer_id = u.id
		ORDER BY p.created_at DESC`)
	defer rows.Close()
	var products []map[string]interface{}
	for rows.Next() {
		var id, producerID int64
		var name, unit, region, createdAt, producerName string
		var price, stock float64
		var isActive int
		rows.Scan(&id, &producerID, &name, &price, &stock, &unit, &region, &isActive, &createdAt, &producerName)
		products = append(products, map[string]interface{}{
			"id": id, "producer_id": producerID, "name": name, "price": price,
			"stock": stock, "unit": unit, "origin_region": region,
			"is_active": isActive, "created_at": createdAt, "producer_name": producerName,
		})
	}
	if products == nil {
		products = []map[string]interface{}{}
	}
	c.JSON(http.StatusOK, products)
}
