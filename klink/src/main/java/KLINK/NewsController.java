
package KLINK;

import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class NewsController {

    private final NewsRepository newsRepository;

    public NewsController(NewsRepository newsRepository) {
        this.newsRepository = newsRepository;
    }

    // Save submitted news into MySQL
    @PostMapping("/api/news/analyze")
    public Map<String, Object> analyzeNews(
            @RequestBody NewsRequest request) {

        if (request.text() == null || request.text().isBlank()) {
            throw new IllegalArgumentException("News text cannot be empty.");
        }

        NewsRecord newsRecord = new NewsRecord(request.text());

        NewsRecord savedRecord = newsRepository.save(newsRecord);

        return Map.of(
                "status", "success",
                "message", "News saved successfully!",
                "id", savedRecord.getId(),
                "receivedText", savedRecord.getText(),
                "createdAt", savedRecord.getCreatedAt()
        );
    }

    // Display saved news history
    @GetMapping("/api/news/history")
    public List<NewsRecord> getNewsHistory() {

        return newsRepository.findAll(
                Sort.by(Sort.Direction.DESC, "createdAt")
        );
    }

    // Clear all saved news history from MySQL
    @DeleteMapping("/api/news/history")
    public Map<String, String> clearHistory() {

        newsRepository.deleteAll();

        return Map.of(
                "status", "success",
                "message", "History cleared successfully!"
        );
    }
}
