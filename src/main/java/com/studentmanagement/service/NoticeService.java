
package com.studentmanagement.service;

import com.studentmanagement.dto.NoticeRequest;
import com.studentmanagement.entity.Notice;
import com.studentmanagement.repository.NoticeRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class NoticeService {

    private final NoticeRepository noticeRepository;

    public NoticeService(NoticeRepository noticeRepository) {
        this.noticeRepository = noticeRepository;
    }

    // Admin: Create a notice
    public Notice createNotice(NoticeRequest request) {

        if (request.getTitle() == null ||
            request.getTitle().isBlank() ||
            request.getDescription() == null ||
            request.getDescription().isBlank()) {
            throw new IllegalArgumentException(
                "Title and description are required"
            );
        }

        Notice notice = new Notice();

        notice.setTitle(request.getTitle().trim());
        notice.setDescription(request.getDescription().trim());

        notice.setNoticeDate(
            request.getNoticeDate() != null
                ? request.getNoticeDate()
                : LocalDate.now()
        );

        return noticeRepository.save(notice);
    }

    // Admin and Student: View all notices
    public List<Notice> getAllNotices() {
        return noticeRepository.findAllByOrderByNoticeDateDesc();
    }

    // Admin: Delete a notice
    public void deleteNotice(Long id) {

        if (!noticeRepository.existsById(id)) {
            throw new RuntimeException("Notice not found");
        }

        noticeRepository.deleteById(id);
    }
}
