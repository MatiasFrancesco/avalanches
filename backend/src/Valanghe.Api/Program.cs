using System.Text.Json;
using System.Text.Json.Serialization;
using Scalar.AspNetCore;
using Valanghe.Api.ErrorHandling;
using Valanghe.Application.Routes;
using Valanghe.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase)));
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<RouteValidationExceptionHandler>();
builder.Services.AddOpenApi();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddSingleton<OutingDatesService>();
// Transient perché dipende dal modello del terreno, un client HTTP tipizzato (transient).
builder.Services.AddTransient<RouteAssessmentService>();

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}

app.MapControllers();

app.Run();

public partial class Program;
