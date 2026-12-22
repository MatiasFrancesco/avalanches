using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Valanghe.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class InitialBulletinsAndRegions : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "bulletins",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    source_name = table.Column<string>(type: "text", nullable: false),
                    validity_date = table.Column<DateOnly>(type: "date", nullable: false),
                    valid_from = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    valid_until = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    published_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    is_unscheduled = table.Column<bool>(type: "boolean", nullable: false),
                    forecasts = table.Column<string>(type: "jsonb", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_bulletins", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "micro_regions",
                columns: table => new
                {
                    id = table.Column<string>(type: "text", nullable: false),
                    data_version = table.Column<string>(type: "text", nullable: false),
                    geojson = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_micro_regions", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_bulletins_source_name_validity_date",
                table: "bulletins",
                columns: new[] { "source_name", "validity_date" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "bulletins");

            migrationBuilder.DropTable(
                name: "micro_regions");
        }
    }
}
