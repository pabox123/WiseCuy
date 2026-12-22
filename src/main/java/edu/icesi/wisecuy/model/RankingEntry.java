package edu.icesi.wisecuy.model;

import jakarta.persistence.*;

@Entity
public class RankingEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(nullable = false, unique = true)
    private User user;
    @Column(nullable = false)
    private long points;
    protected RankingEntry() {}
    public RankingEntry(User user, long points) { this.user = user; this.points = points; }
    public Long getId() { return id; }
    public User getUser() { return user; }
    public long getPoints() { return points; }
    public void setPoints(long points) { this.points = points; }
}
