using System.Text.Json;
using System.Text.Json.Serialization;
using Scalar.AspNetCore;
using Valanghe.Api.ErrorHandling;
using Valanghe.Api.OpenApi;
using Valanghe.Application.Routes;
using Valanghe.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// Le opzioni dei controller servono alle risposte, quelle HTTP al generatore del documento OpenAPI.
var camelCaseEnums = new JsonStringEnumConverter(JsonNamingPolicy.CamelCase);
builder.Services.AddControllers()
    .AddJsonOptions(options => options.JsonSerializerOptions.Converters.Add(camelCaseEnums));
builder.Services.ConfigureHttpJsonOptions(options => options.SerializerOptions.Converters.Add(camelCaseEnums));
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<RouteValidationExceptionHandler>();
builder.Services.AddExceptionHandler<PlaceQueryValidationExceptionHandler>();
builder.Services.AddExceptionHandler<PlaceSearchUnavailableExceptionHandler>();
builder.Services.AddOpenApi(options => options.AddSchemaTransformer<EnumAsStringSchemaTransformer>());
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddSingleton<OutingDatesService>();
// Transient perché dipendono da client HTTP tipizzati (transient): terreno e ricerca dei luoghi.
builder.Services.AddTransient<RouteAssessmentService>();
builder.Services.AddTransient<PlaceSearchService>();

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
