using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Threading.Tasks;

namespace GreenSkillDemo
{
    /// <summary>
    /// Exemple pédagogique illustrant les anti-patterns polyglottes (C#)
    /// détectés par /greenskill-analyser : concaténation en boucle et appels HTTP en boucle.
    /// </summary>
    public class ReportService
    {
        private readonly HttpClient _http = new HttpClient();

        public async Task<string> BuildCatalogCsvAsync(List<int> itemIds)
        {
            string csv = "id;title\n";
            foreach (var id in itemIds)
            {
                // Anti-pattern GS-IO-01 : appel service web dans une boucle (N+1)
                var response = await _http.GetAsync($"https://api.example.org/items/{id}");
                var body = await response.Content.ReadAsStringAsync();

                // Anti-pattern GS-MEM-01 : concaténation de chaînes en boucle au lieu de StringBuilder
                csv += $"{id};{body}\n";
            }
            return csv;
        }
    }
}
