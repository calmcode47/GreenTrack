# models.py
# SQLAlchemy models for persistent data storage

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Optional, List, Dict, Any
from sqlalchemy import (
    String, Integer, Float, Boolean, DateTime, Text, JSON,
    ForeignKey, UniqueConstraint, Index
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from db import Base


def utc_now() -> datetime:
    """Return current UTC datetime"""
    return datetime.now(timezone.utc)


def generate_uuid() -> str:
    """Generate UUID string"""
    return str(uuid.uuid4())


# ----------------------------
# User Models
# ----------------------------

class User(Base):
    __tablename__ = "users"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    email: Mapped[str] = mapped_column(String(320), unique=True, nullable=False, index=True)
    username: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    full_name: Mapped[Optional[str]] = mapped_column(String(200))
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)
    avatar_url: Mapped[Optional[str]] = mapped_column(String(500))
    
    # User settings
    notifications_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    dark_mode: Mapped[bool] = mapped_column(Boolean, default=False)
    language: Mapped[str] = mapped_column(String(10), default="en")
    units: Mapped[str] = mapped_column(String(10), default="metric")  # metric or imperial
    privacy: Mapped[str] = mapped_column(String(20), default="public")  # public, private, friends
    
    # Gamification
    total_points: Mapped[int] = mapped_column(Integer, default=0)
    level: Mapped[str] = mapped_column(String(50), default="Beginner")
    streak_days: Mapped[int] = mapped_column(Integer, default=0)
    
    # Status
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=False)
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    last_login: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    last_active: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    
    # Relationships
    footprints: Mapped[List["CarbonFootprint"]] = relationship("CarbonFootprint", back_populates="user", cascade="all, delete-orphan")
    achievements: Mapped[List["UserAchievement"]] = relationship("UserAchievement", back_populates="user", cascade="all, delete-orphan")
    posts: Mapped[List["CommunityPost"]] = relationship("CommunityPost", back_populates="user", cascade="all, delete-orphan")
    challenge_participations: Mapped[List["ChallengeParticipation"]] = relationship("ChallengeParticipation", back_populates="user", cascade="all, delete-orphan")
    analytics_events: Mapped[List["AnalyticsEvent"]] = relationship("AnalyticsEvent", back_populates="user", cascade="all, delete-orphan")


# ----------------------------
# Carbon Footprint Models
# ----------------------------

class CarbonFootprint(Base):
    __tablename__ = "carbon_footprints"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False, index=True)
    
    # Footprint data
    date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, index=True)
    transportation: Mapped[float] = mapped_column(Float, default=0.0)
    energy: Mapped[float] = mapped_column(Float, default=0.0)
    food: Mapped[float] = mapped_column(Float, default=0.0)
    waste: Mapped[float] = mapped_column(Float, default=0.0)
    consumption: Mapped[float] = mapped_column(Float, default=0.0)
    total: Mapped[float] = mapped_column(Float, nullable=False)
    
    # Additional data
    recommendations: Mapped[Optional[List[str]]] = mapped_column(JSON)
    comparison_data: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON)
    notes: Mapped[Optional[str]] = mapped_column(Text)
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    
    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="footprints")
    
    # Indexes
    __table_args__ = (
        Index("ix_carbon_footprints_user_date", "user_id", "date"),
    )


# ----------------------------
# Gamification Models
# ----------------------------

class Achievement(Base):
    __tablename__ = "achievements"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    icon: Mapped[str] = mapped_column(String(50), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    points: Mapped[int] = mapped_column(Integer, nullable=False)
    rarity: Mapped[str] = mapped_column(String(20), default="common")  # common, rare, epic, legendary
    
    # Requirements
    requirements: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON)
    
    # Status
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    
    # Relationships
    user_achievements: Mapped[List["UserAchievement"]] = relationship("UserAchievement", back_populates="achievement", cascade="all, delete-orphan")


class UserAchievement(Base):
    __tablename__ = "user_achievements"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False, index=True)
    achievement_id: Mapped[str] = mapped_column(String, ForeignKey("achievements.id"), nullable=False, index=True)
    
    # Progress tracking
    progress_current: Mapped[int] = mapped_column(Integer, default=0)
    progress_target: Mapped[int] = mapped_column(Integer, default=1)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    
    # Timestamps
    unlocked_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    
    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="achievements")
    achievement: Mapped["Achievement"] = relationship("Achievement", back_populates="user_achievements")
    
    # Constraints
    __table_args__ = (
        UniqueConstraint("user_id", "achievement_id", name="uq_user_achievement"),
    )


class Challenge(Base):
    __tablename__ = "challenges"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    difficulty: Mapped[str] = mapped_column(String(20), default="easy")  # easy, medium, hard
    points: Mapped[int] = mapped_column(Integer, nullable=False)
    duration_days: Mapped[int] = mapped_column(Integer, nullable=False)
    
    # Challenge details
    requirements: Mapped[Optional[List[str]]] = mapped_column(JSON)
    rewards: Mapped[Optional[List[str]]] = mapped_column(JSON)
    
    # Dates
    start_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    end_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    
    # Status
    status: Mapped[str] = mapped_column(String(20), default="active", index=True)  # active, completed, expired
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    
    # Relationships
    participations: Mapped[List["ChallengeParticipation"]] = relationship("ChallengeParticipation", back_populates="challenge", cascade="all, delete-orphan")


class ChallengeParticipation(Base):
    __tablename__ = "challenge_participations"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False, index=True)
    challenge_id: Mapped[str] = mapped_column(String, ForeignKey("challenges.id"), nullable=False, index=True)
    
    # Progress
    progress_current: Mapped[int] = mapped_column(Integer, default=0)
    progress_target: Mapped[int] = mapped_column(Integer, default=1)
    is_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    
    # Timestamps
    joined_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    
    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="challenge_participations")
    challenge: Mapped["Challenge"] = relationship("Challenge", back_populates="participations")
    
    # Constraints
    __table_args__ = (
        UniqueConstraint("user_id", "challenge_id", name="uq_user_challenge"),
    )


# ----------------------------
# Community Models
# ----------------------------

class CommunityPost(Base):
    __tablename__ = "community_posts"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False, index=True)
    
    # Content
    content: Mapped[str] = mapped_column(Text, nullable=False)
    post_type: Mapped[str] = mapped_column(String(50), default="tip", index=True)  # tip, achievement, question, celebration
    images: Mapped[Optional[List[str]]] = mapped_column(JSON)
    tags: Mapped[Optional[List[str]]] = mapped_column(JSON)
    location: Mapped[Optional[str]] = mapped_column(String(200))
    
    # Engagement
    likes_count: Mapped[int] = mapped_column(Integer, default=0)
    comments_count: Mapped[int] = mapped_column(Integer, default=0)
    shares_count: Mapped[int] = mapped_column(Integer, default=0)
    
    # Status
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    is_reported: Mapped[bool] = mapped_column(Boolean, default=False)
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    
    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="posts")
    comments: Mapped[List["PostComment"]] = relationship("PostComment", back_populates="post", cascade="all, delete-orphan")
    likes: Mapped[List["PostLike"]] = relationship("PostLike", back_populates="post", cascade="all, delete-orphan")


class PostComment(Base):
    __tablename__ = "post_comments"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    post_id: Mapped[str] = mapped_column(String, ForeignKey("community_posts.id"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False, index=True)
    
    # Content
    content: Mapped[str] = mapped_column(Text, nullable=False)
    
    # Status
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)
    
    # Relationships
    post: Mapped["CommunityPost"] = relationship("CommunityPost", back_populates="comments")
    user: Mapped["User"] = relationship("User")


class PostLike(Base):
    __tablename__ = "post_likes"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    post_id: Mapped[str] = mapped_column(String, ForeignKey("community_posts.id"), nullable=False, index=True)
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"), nullable=False, index=True)
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now)
    
    # Relationships
    post: Mapped["CommunityPost"] = relationship("CommunityPost", back_populates="likes")
    user: Mapped["User"] = relationship("User")
    
    # Constraints
    __table_args__ = (
        UniqueConstraint("post_id", "user_id", name="uq_post_like"),
    )


# ----------------------------
# Analytics Models
# ----------------------------

class AnalyticsEvent(Base):
    __tablename__ = "analytics_events"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    user_id: Mapped[Optional[str]] = mapped_column(String, ForeignKey("users.id"), index=True)
    
    # Event data
    event_name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    event_category: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    event_label: Mapped[Optional[str]] = mapped_column(String(200))
    event_value: Mapped[Optional[float]] = mapped_column(Float)
    
    # Additional data
    properties: Mapped[Optional[Dict[str, Any]]] = mapped_column(JSON)
    
    # Session info
    session_id: Mapped[Optional[str]] = mapped_column(String(100))
    ip_address: Mapped[Optional[str]] = mapped_column(String(45))
    user_agent: Mapped[Optional[str]] = mapped_column(Text)
    
    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)
    
    # Relationships
    user: Mapped[Optional["User"]] = relationship("User", back_populates="analytics_events")


# ----------------------------
# System Models
# ----------------------------

class SystemMetric(Base):
    __tablename__ = "system_metrics"
    
    id: Mapped[str] = mapped_column(String, primary_key=True, default=generate_uuid)
    
    # Metric data
    metric_name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    metric_value: Mapped[float] = mapped_column(Float, nullable=False)
    metric_type: Mapped[str] = mapped_column(String(50), default="gauge")  # gauge, counter, histogram
    
    # Additional data
    tags: Mapped[Optional[Dict[str, str]]] = mapped_column(JSON)
    
    # Timestamps
    timestamp: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, index=True)
    
    # Indexes
    __table_args__ = (
        Index("ix_system_metrics_name_timestamp", "metric_name", "timestamp"),
    )