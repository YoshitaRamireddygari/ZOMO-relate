package com.relate.backend.repository;

import com.relate.backend.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findByReportedBy(String reportedBy);
    void deleteByReportedBy(String reportedBy);
    void deleteByReportedUser(String reportedUser);
}
