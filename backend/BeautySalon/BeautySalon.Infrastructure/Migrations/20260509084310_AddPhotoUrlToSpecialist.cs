using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BeautySalon.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddPhotoUrlToSpecialist : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "PhotoUrl",
                table: "Specialists",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PhotoUrl",
                table: "Specialists");
        }
    }
}
