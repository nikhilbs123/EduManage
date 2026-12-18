
package com.studentmanagement.dto;

import java.time.LocalDate;

public class MarksResponse {

    private Long id;
    private Long studentId;
    private String studentName;
    private String usn;
    private String subject;
    private String assessmentType;
    private Double maxMarks;
    private Double marksObtained;
    private Double percentage;
    private LocalDate examDate;

    public MarksResponse(
        Long id,
        Long studentId,
        String studentName,
        String usn,
        String subject,
        String assessmentType,
        Double maxMarks,
        Double marksObtained,
        LocalDate examDate
    ) {
        this.id = id;
        this.studentId = studentId;
        this.studentName = studentName;
        this.usn = usn;
        this.subject = subject;
        this.assessmentType = assessmentType;
        this.maxMarks = maxMarks;
        this.marksObtained = marksObtained;
        this.percentage = maxMarks > 0
            ? (marksObtained / maxMarks) * 100
            : 0.0;
        this.examDate = examDate;
    }

    public Long getId() { return id; }
    public Long getStudentId() { return studentId; }
    public String getStudentName() { return studentName; }
    public String getUsn() { return usn; }
    public String getSubject() { return subject; }
    public String getAssessmentType() { return assessmentType; }
    public Double getMaxMarks() { return maxMarks; }
    public Double getMarksObtained() { return marksObtained; }
    public Double getPercentage() { return percentage; }
    public LocalDate getExamDate() { return examDate; }
}
