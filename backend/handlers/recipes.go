package handlers

import (
	"net/http"

	"delcampo/db"
	"delcampo/models"

	"github.com/gin-gonic/gin"
)

type RecipeRow struct {
	ID          int64             `json:"id"`
	ProductID   int64             `json:"product_id"`
	Title       string            `json:"title"`
	Description string            `json:"description"`
	Ingredients string            `json:"ingredients"`
	Steps       string            `json:"steps"`
	PrepTime    int               `json:"prep_time"`
	Servings    int               `json:"servings"`
	Difficulty  string            `json:"difficulty"`
	ImageURL    models.NullString `json:"image_url"`
}

func GetRecipesByProduct(c *gin.Context) {
	productID := c.Param("productId")
	rows, err := db.DB.Query("SELECT id, product_id, title, description, ingredients, steps, prep_time, servings, difficulty, image_url FROM recipes WHERE product_id = ?", productID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()
	var recipes []RecipeRow
	for rows.Next() {
		var r RecipeRow
		rows.Scan(&r.ID, &r.ProductID, &r.Title, &r.Description, &r.Ingredients, &r.Steps, &r.PrepTime, &r.Servings, &r.Difficulty, &r.ImageURL)
		recipes = append(recipes, r)
	}
	if recipes == nil {
		recipes = []RecipeRow{}
	}
	c.JSON(http.StatusOK, recipes)
}

func GetRecipe(c *gin.Context) {
	var r RecipeRow
	err := db.DB.QueryRow("SELECT id, product_id, title, description, ingredients, steps, prep_time, servings, difficulty, image_url FROM recipes WHERE id = ?", c.Param("id")).
		Scan(&r.ID, &r.ProductID, &r.Title, &r.Description, &r.Ingredients, &r.Steps, &r.PrepTime, &r.Servings, &r.Difficulty, &r.ImageURL)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Receta no encontrada"})
		return
	}
	c.JSON(http.StatusOK, r)
}

func CreateRecipe(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	var body struct {
		ProductID   int64    `json:"product_id" binding:"required"`
		Title       string   `json:"title" binding:"required"`
		Description string   `json:"description"`
		Ingredients []string `json:"ingredients" binding:"required"`
		Steps       []string `json:"steps" binding:"required"`
		PrepTime    int      `json:"prep_time"`
		Servings    int      `json:"servings"`
		Difficulty  string   `json:"difficulty"`
		ImageURL    string   `json:"image_url"`
	}
	if err := c.ShouldBindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Campos requeridos: product_id, title, ingredients, steps"})
		return
	}
	var producerID int64
	if err := db.DB.QueryRow("SELECT producer_id FROM products WHERE id = ?", body.ProductID).Scan(&producerID); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Producto no encontrado"})
		return
	}
	if claims.Role != "admin" && producerID != claims.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "No puedes agregar recetas a este producto"})
		return
	}
	ingJSON := toJSON(body.Ingredients)
	stepsJSON := toJSON(body.Steps)
	if body.PrepTime == 0 {
		body.PrepTime = 20
	}
	if body.Servings == 0 {
		body.Servings = 4
	}
	if body.Difficulty == "" {
		body.Difficulty = "Fácil"
	}
	res, _ := db.DB.Exec(
		"INSERT INTO recipes (product_id, title, description, ingredients, steps, prep_time, servings, difficulty, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
		body.ProductID, body.Title, body.Description, ingJSON, stepsJSON, body.PrepTime, body.Servings, body.Difficulty, nullStr(body.ImageURL),
	)
	id, _ := res.LastInsertId()
	c.JSON(http.StatusCreated, gin.H{"id": id, "message": "Receta creada"})
}

func DeleteRecipe(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	var producerID int64
	if err := db.DB.QueryRow("SELECT p.producer_id FROM recipes r JOIN products p ON r.product_id = p.id WHERE r.id = ?", c.Param("id")).Scan(&producerID); err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Receta no encontrada"})
		return
	}
	if claims.Role != "admin" && producerID != claims.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "No puedes eliminar esta receta"})
		return
	}
	db.DB.Exec("DELETE FROM recipes WHERE id = ?", c.Param("id"))
	c.JSON(http.StatusOK, gin.H{"message": "Receta eliminada"})
}

func toJSON(arr []string) string {
	if len(arr) == 0 {
		return "[]"
	}
	b := `[`
	for i, s := range arr {
		if i > 0 {
			b += ","
		}
		b += `"` + s + `"`
	}
	b += `]`
	return b
}
