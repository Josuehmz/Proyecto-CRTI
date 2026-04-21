package handlers

import (
	"net/http"

	"delcampo/db"
	"delcampo/models"

	"github.com/gin-gonic/gin"
)

func GetFarmerProfile(c *gin.Context) {
	userID := c.Param("userId")
	type Profile struct {
		ID          int64             `json:"id"`
		UserID      int64             `json:"user_id"`
		FarmName    string            `json:"farm_name"`
		Location    string            `json:"location"`
		Region      string            `json:"region"`
		Bio         string            `json:"bio"`
		FoundedYear models.NullInt64  `json:"founded_year"`
		PhotoURL    models.NullString `json:"photo_url"`
		Name        string            `json:"name"`
		Email       string            `json:"email"`
		Phone       models.NullString `json:"phone"`
	}
	var p Profile
	err := db.DB.QueryRow(`
		SELECT fp.id, fp.user_id, COALESCE(fp.farm_name,''), COALESCE(fp.location,''),
		       COALESCE(fp.region,''), COALESCE(fp.bio,''), fp.founded_year, fp.photo_url,
		       u.name, u.email, u.phone
		FROM farmer_profiles fp
		JOIN users u ON fp.user_id = u.id
		WHERE fp.user_id = ?`, userID).
		Scan(&p.ID, &p.UserID, &p.FarmName, &p.Location, &p.Region, &p.Bio, &p.FoundedYear, &p.PhotoURL, &p.Name, &p.Email, &p.Phone)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Perfil de productor no encontrado"})
		return
	}
	c.JSON(http.StatusOK, p)
}

func UpdateFarmerProfile(c *gin.Context) {
	claims := c.MustGet("user").(*models.Claims)
	var body struct {
		FarmName    string `json:"farm_name"`
		Location    string `json:"location"`
		Region      string `json:"region"`
		Bio         string `json:"bio"`
		FoundedYear *int   `json:"founded_year"`
		PhotoURL    string `json:"photo_url"`
		UserID      int64  `json:"user_id"`
	}
	c.ShouldBindJSON(&body)

	userID := claims.ID
	if claims.Role == "admin" && body.UserID != 0 {
		userID = body.UserID
	}

	var existing int64
	db.DB.QueryRow("SELECT id FROM farmer_profiles WHERE user_id = ?", userID).Scan(&existing)
	if existing == 0 {
		db.DB.Exec("INSERT INTO farmer_profiles (user_id, farm_name, location, region, bio, founded_year, photo_url) VALUES (?, ?, ?, ?, ?, ?, ?)",
			userID, body.FarmName, body.Location, body.Region, body.Bio, body.FoundedYear, nullStr(body.PhotoURL))
	} else {
		db.DB.Exec(`UPDATE farmer_profiles SET farm_name=?, location=?, region=?, bio=?, founded_year=?, photo_url=? WHERE user_id=?`,
			body.FarmName, body.Location, body.Region, body.Bio, body.FoundedYear, nullStr(body.PhotoURL), userID)
	}
	c.JSON(http.StatusOK, gin.H{"message": "Perfil actualizado"})
}
