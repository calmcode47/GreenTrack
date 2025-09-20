# database_service.py
# Database service layer for persistent data operations

from __future__ import annotations

from datetime import datetime, timezone, timedelta
from typing import Optional, List, Dict, Any, Tuple
from sqlalchemy import select, func, desc, asc, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload, joinedload

from models import (
    User, CarbonFootprint, Achievement, UserAchievement, 
    Challenge, ChallengeParticipation, CommunityPost, 
    PostComment, PostLike, AnalyticsEvent, SystemMetric
)
from hashing import get_password_hash, verify_password


class DatabaseService:
    """Service layer for database operations"""
    
    def __init__(self, session: AsyncSession):
        self.session = session
    
    # ----------------------------
    # User Operations
    # ----------------------------
    
    async def create_user(
        self, 
        email: str, 
        password: str, 
        full_name: Optional[str] = None,
        username: Optional[str] = None
    ) -> User:
        """Create a new user"""
        if not username:
            username = email.split('@')[0]  # Use email prefix as username
        
        # Check if user already exists
        existing_user = await self.get_user_by_email(email)
        if existing_user:
            raise ValueError("User with this email already exists")
        
        # Check if username is taken
        existing_username = await self.get_user_by_username(username)
        if existing_username:
            # Generate unique username
            counter = 1
            base_username = username
            while existing_username:
                username = f"{base_username}_{counter}"
                existing_username = await self.get_user_by_username(username)
                counter += 1
        
        hashed_password = get_password_hash(password)
        
        user = User(
            email=email,
            username=username,
            full_name=full_name,
            hashed_password=hashed_password,
            last_active=datetime.now(timezone.utc)
        )
        
        self.session.add(user)
        await self.session.commit()
        await self.session.refresh(user)
        
        return user
    
    async def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email"""
        result = await self.session.execute(
            select(User).where(User.email == email)
        )
        return result.scalar_one_or_none()
    
    async def get_user_by_username(self, username: str) -> Optional[User]:
        """Get user by username"""
        result = await self.session.execute(
            select(User).where(User.username == username)
        )
        return result.scalar_one_or_none()
    
    async def get_user_by_id(self, user_id: str) -> Optional[User]:
        """Get user by ID"""
        result = await self.session.execute(
            select(User).where(User.id == user_id)
        )
        return result.scalar_one_or_none()
    
    async def authenticate_user(self, email: str, password: str) -> Optional[User]:
        """Authenticate user with email and password"""
        user = await self.get_user_by_email(email)
        if not user or not verify_password(password, user.hashed_password):
            return None
        
        # Update last login
        user.last_login = datetime.now(timezone.utc)
        user.last_active = datetime.now(timezone.utc)
        await self.session.commit()
        
        return user
    
    async def update_user_activity(self, user_id: str) -> None:
        """Update user's last active timestamp"""
        user = await self.get_user_by_id(user_id)
        if user:
            user.last_active = datetime.now(timezone.utc)
            await self.session.commit()
    
    async def update_user_profile(
        self, 
        user_id: str, 
        **updates
    ) -> Optional[User]:
        """Update user profile"""
        user = await self.get_user_by_id(user_id)
        if not user:
            return None
        
        for key, value in updates.items():
            if hasattr(user, key):
                setattr(user, key, value)
        
        user.updated_at = datetime.now(timezone.utc)
        await self.session.commit()
        await self.session.refresh(user)
        
        return user
    
    # ----------------------------
    # Carbon Footprint Operations
    # ----------------------------
    
    async def create_carbon_footprint(
        self,
        user_id: str,
        categories: Dict[str, float],
        date: Optional[datetime] = None,
        notes: Optional[str] = None
    ) -> CarbonFootprint:
        """Create a new carbon footprint entry"""
        if not date:
            date = datetime.now(timezone.utc)
        
        total = sum(categories.values())
        
        # Generate recommendations based on categories
        recommendations = []
        if categories.get("transportation", 0) > 100:
            recommendations.append("Consider using public transportation or carpooling")
        if categories.get("energy", 0) > 50:
            recommendations.append("Switch to energy-efficient appliances and LED lighting")
        if categories.get("food", 0) > 30:
            recommendations.append("Try incorporating more plant-based meals")
        
        footprint = CarbonFootprint(
            user_id=user_id,
            date=date,
            transportation=categories.get("transportation", 0),
            energy=categories.get("energy", 0),
            food=categories.get("food", 0),
            waste=categories.get("waste", 0),
            consumption=categories.get("consumption", 0),
            total=total,
            recommendations=recommendations,
            comparison_data={
                "previousPeriod": total * 0.9,  # Mock previous period
                "average": 75.5,  # Mock average
                "percentile": 65.0  # Mock percentile
            },
            notes=notes
        )
        
        self.session.add(footprint)
        await self.session.commit()
        await self.session.refresh(footprint)
        
        # Update user streak and points
        await self._update_user_streak(user_id)
        await self._award_points(user_id, 10)  # 10 points for logging footprint
        
        return footprint
    
    async def get_user_footprints(
        self,
        user_id: str,
        page: int = 1,
        limit: int = 10,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> Tuple[List[CarbonFootprint], int]:
        """Get user's carbon footprint history with pagination"""
        query = select(CarbonFootprint).where(CarbonFootprint.user_id == user_id)
        
        if start_date:
            query = query.where(CarbonFootprint.date >= start_date)
        if end_date:
            query = query.where(CarbonFootprint.date <= end_date)
        
        # Count total
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.session.execute(count_query)
        total = total_result.scalar()
        
        # Get paginated results
        query = query.order_by(desc(CarbonFootprint.date))
        query = query.offset((page - 1) * limit).limit(limit)
        
        result = await self.session.execute(query)
        footprints = result.scalars().all()
        
        return list(footprints), total
    
    async def get_footprint_analytics(
        self,
        user_id: str,
        period: str = "month"
    ) -> Dict[str, Any]:
        """Get carbon footprint analytics for user"""
        # Calculate date range based on period
        now = datetime.now(timezone.utc)
        if period == "week":
            start_date = now - timedelta(days=7)
        elif period == "month":
            start_date = now - timedelta(days=30)
        else:  # year
            start_date = now - timedelta(days=365)
        
        # Get footprints in period
        query = select(CarbonFootprint).where(
            and_(
                CarbonFootprint.user_id == user_id,
                CarbonFootprint.date >= start_date
            )
        ).order_by(CarbonFootprint.date)
        
        result = await self.session.execute(query)
        footprints = result.scalars().all()
        
        if not footprints:
            return {
                "trends": [],
                "breakdown": [],
                "insights": ["No data available for this period"],
                "goals": []
            }
        
        # Calculate trends
        trends = [
            {
                "date": fp.date.isoformat(),
                "value": fp.total
            }
            for fp in footprints
        ]
        
        # Calculate category breakdown
        total_transport = sum(fp.transportation for fp in footprints)
        total_energy = sum(fp.energy for fp in footprints)
        total_food = sum(fp.food for fp in footprints)
        total_waste = sum(fp.waste for fp in footprints)
        total_consumption = sum(fp.consumption for fp in footprints)
        
        grand_total = total_transport + total_energy + total_food + total_waste + total_consumption
        
        breakdown = []
        if grand_total > 0:
            breakdown = [
                {
                    "category": "Transportation",
                    "percentage": round((total_transport / grand_total) * 100, 1),
                    "value": total_transport
                },
                {
                    "category": "Energy",
                    "percentage": round((total_energy / grand_total) * 100, 1),
                    "value": total_energy
                },
                {
                    "category": "Food",
                    "percentage": round((total_food / grand_total) * 100, 1),
                    "value": total_food
                },
                {
                    "category": "Waste",
                    "percentage": round((total_waste / grand_total) * 100, 1),
                    "value": total_waste
                },
                {
                    "category": "Consumption",
                    "percentage": round((total_consumption / grand_total) * 100, 1),
                    "value": total_consumption
                }
            ]
        
        # Generate insights
        insights = []
        avg_total = sum(fp.total for fp in footprints) / len(footprints)
        
        if avg_total > 100:
            insights.append("Your average carbon footprint is above the recommended level")
        else:
            insights.append("Great job! Your carbon footprint is within recommended levels")
        
        if len(footprints) > 1:
            recent_trend = footprints[-1].total - footprints[0].total
            if recent_trend < 0:
                insights.append("Your carbon footprint is trending downward - keep it up!")
            elif recent_trend > 0:
                insights.append("Your carbon footprint has increased recently - consider making some changes")
        
        return {
            "trends": trends,
            "breakdown": breakdown,
            "insights": insights,
            "goals": [
                {"target": 50, "current": avg_total, "progress": min(100, (50 / max(avg_total, 1)) * 100)}
            ]
        }
    
    # ----------------------------
    # Achievement Operations
    # ----------------------------
    
    async def create_achievement(
        self,
        title: str,
        description: str,
        icon: str,
        category: str,
        points: int,
        rarity: str = "common",
        requirements: Optional[Dict[str, Any]] = None
    ) -> Achievement:
        """Create a new achievement"""
        achievement = Achievement(
            title=title,
            description=description,
            icon=icon,
            category=category,
            points=points,
            rarity=rarity,
            requirements=requirements
        )
        
        self.session.add(achievement)
        await self.session.commit()
        await self.session.refresh(achievement)
        
        return achievement
    
    async def get_all_achievements(self) -> List[Achievement]:
        """Get all active achievements"""
        result = await self.session.execute(
            select(Achievement).where(Achievement.is_active == True)
        )
        return list(result.scalars().all())
    
    async def get_user_achievements(self, user_id: str) -> List[UserAchievement]:
        """Get user's achievements with progress"""
        result = await self.session.execute(
            select(UserAchievement)
            .options(joinedload(UserAchievement.achievement))
            .where(UserAchievement.user_id == user_id)
        )
        return list(result.scalars().all())
    
    async def award_achievement(self, user_id: str, achievement_id: str) -> Optional[UserAchievement]:
        """Award achievement to user"""
        # Check if user already has this achievement
        existing = await self.session.execute(
            select(UserAchievement).where(
                and_(
                    UserAchievement.user_id == user_id,
                    UserAchievement.achievement_id == achievement_id
                )
            )
        )
        
        if existing.scalar_one_or_none():
            return None  # Already has achievement
        
        # Get achievement details
        achievement = await self.session.execute(
            select(Achievement).where(Achievement.id == achievement_id)
        )
        achievement = achievement.scalar_one_or_none()
        
        if not achievement:
            return None
        
        # Create user achievement
        user_achievement = UserAchievement(
            user_id=user_id,
            achievement_id=achievement_id,
            is_completed=True,
            unlocked_at=datetime.now(timezone.utc)
        )
        
        self.session.add(user_achievement)
        
        # Award points to user
        await self._award_points(user_id, achievement.points)
        
        await self.session.commit()
        await self.session.refresh(user_achievement)
        
        return user_achievement
    
    # ----------------------------
    # Challenge Operations
    # ----------------------------
    
    async def create_challenge(
        self,
        title: str,
        description: str,
        category: str,
        difficulty: str,
        points: int,
        duration_days: int,
        start_date: datetime,
        requirements: Optional[List[str]] = None,
        rewards: Optional[List[str]] = None
    ) -> Challenge:
        """Create a new challenge"""
        end_date = start_date + timedelta(days=duration_days)
        
        challenge = Challenge(
            title=title,
            description=description,
            category=category,
            difficulty=difficulty,
            points=points,
            duration_days=duration_days,
            start_date=start_date,
            end_date=end_date,
            requirements=requirements or [],
            rewards=rewards or []
        )
        
        self.session.add(challenge)
        await self.session.commit()
        await self.session.refresh(challenge)
        
        return challenge
    
    async def get_challenges(
        self,
        status: Optional[str] = None,
        category: Optional[str] = None
    ) -> List[Challenge]:
        """Get challenges with optional filtering"""
        query = select(Challenge).where(Challenge.is_active == True)
        
        if status:
            query = query.where(Challenge.status == status)
        if category:
            query = query.where(Challenge.category == category)
        
        query = query.order_by(desc(Challenge.created_at))
        
        result = await self.session.execute(query)
        return list(result.scalars().all())
    
    async def join_challenge(self, user_id: str, challenge_id: str) -> Optional[ChallengeParticipation]:
        """Join a challenge"""
        # Check if already participating
        existing = await self.session.execute(
            select(ChallengeParticipation).where(
                and_(
                    ChallengeParticipation.user_id == user_id,
                    ChallengeParticipation.challenge_id == challenge_id
                )
            )
        )
        
        if existing.scalar_one_or_none():
            return None  # Already participating
        
        participation = ChallengeParticipation(
            user_id=user_id,
            challenge_id=challenge_id
        )
        
        self.session.add(participation)
        await self.session.commit()
        await self.session.refresh(participation)
        
        return participation
    
    async def get_challenge_participants_count(self, challenge_id: str) -> int:
        """Get number of participants in a challenge"""
        result = await self.session.execute(
            select(func.count(ChallengeParticipation.id))
            .where(ChallengeParticipation.challenge_id == challenge_id)
        )
        return result.scalar() or 0
    
    # ----------------------------
    # Community Operations
    # ----------------------------
    
    async def create_post(
        self,
        user_id: str,
        content: str,
        post_type: str = "tip",
        images: Optional[List[str]] = None,
        tags: Optional[List[str]] = None,
        location: Optional[str] = None
    ) -> CommunityPost:
        """Create a new community post"""
        post = CommunityPost(
            user_id=user_id,
            content=content,
            post_type=post_type,
            images=images or [],
            tags=tags or [],
            location=location
        )
        
        self.session.add(post)
        await self.session.commit()
        await self.session.refresh(post)
        
        return post
    
    async def get_posts(
        self,
        page: int = 1,
        limit: int = 10,
        post_type: Optional[str] = None,
        tag: Optional[str] = None
    ) -> Tuple[List[CommunityPost], int]:
        """Get community posts with pagination"""
        query = select(CommunityPost).options(joinedload(CommunityPost.user))
        query = query.where(CommunityPost.is_active == True)
        
        if post_type:
            query = query.where(CommunityPost.post_type == post_type)
        if tag:
            query = query.where(CommunityPost.tags.contains([tag]))
        
        # Count total
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.session.execute(count_query)
        total = total_result.scalar()
        
        # Get paginated results
        query = query.order_by(desc(CommunityPost.created_at))
        query = query.offset((page - 1) * limit).limit(limit)
        
        result = await self.session.execute(query)
        posts = result.scalars().all()
        
        return list(posts), total
    
    async def like_post(self, user_id: str, post_id: str) -> bool:
        """Like/unlike a post"""
        # Check if already liked
        existing = await self.session.execute(
            select(PostLike).where(
                and_(
                    PostLike.user_id == user_id,
                    PostLike.post_id == post_id
                )
            )
        )
        existing_like = existing.scalar_one_or_none()
        
        if existing_like:
            # Unlike
            await self.session.delete(existing_like)
            # Decrease like count
            post = await self.session.get(CommunityPost, post_id)
            if post:
                post.likes_count = max(0, post.likes_count - 1)
            liked = False
        else:
            # Like
            like = PostLike(user_id=user_id, post_id=post_id)
            self.session.add(like)
            # Increase like count
            post = await self.session.get(CommunityPost, post_id)
            if post:
                post.likes_count += 1
            liked = True
        
        await self.session.commit()
        return liked
    
    async def add_comment(self, user_id: str, post_id: str, content: str) -> PostComment:
        """Add comment to a post"""
        comment = PostComment(
            user_id=user_id,
            post_id=post_id,
            content=content
        )
        
        self.session.add(comment)
        
        # Increase comment count
        post = await self.session.get(CommunityPost, post_id)
        if post:
            post.comments_count += 1
        
        await self.session.commit()
        await self.session.refresh(comment)
        
        return comment
    
    # ----------------------------
    # Analytics Operations
    # ----------------------------
    
    async def track_event(
        self,
        event_name: str,
        event_category: str,
        user_id: Optional[str] = None,
        event_label: Optional[str] = None,
        event_value: Optional[float] = None,
        properties: Optional[Dict[str, Any]] = None,
        session_id: Optional[str] = None,
        ip_address: Optional[str] = None,
        user_agent: Optional[str] = None
    ) -> AnalyticsEvent:
        """Track an analytics event"""
        event = AnalyticsEvent(
            user_id=user_id,
            event_name=event_name,
            event_category=event_category,
            event_label=event_label,
            event_value=event_value,
            properties=properties,
            session_id=session_id,
            ip_address=ip_address,
            user_agent=user_agent
        )
        
        self.session.add(event)
        await self.session.commit()
        
        return event
    
    async def get_dashboard_analytics(self) -> Dict[str, Any]:
        """Get dashboard analytics data"""
        # Get total users
        total_users_result = await self.session.execute(
            select(func.count(User.id))
        )
        total_users = total_users_result.scalar() or 0
        
        # Get total footprints
        total_footprints_result = await self.session.execute(
            select(func.count(CarbonFootprint.id))
        )
        total_footprints = total_footprints_result.scalar() or 0
        
        # Get CO2 saved (sum of all footprint totals)
        co2_saved_result = await self.session.execute(
            select(func.sum(CarbonFootprint.total))
        )
        co2_saved = co2_saved_result.scalar() or 0
        
        # Get active challenges count
        active_challenges_result = await self.session.execute(
            select(func.count(Challenge.id)).where(Challenge.status == "active")
        )
        active_challenges = active_challenges_result.scalar() or 0
        
        # Get user growth (last 30 days)
        thirty_days_ago = datetime.now(timezone.utc) - timedelta(days=30)
        user_growth_result = await self.session.execute(
            select(
                func.date(User.created_at).label('date'),
                func.count(User.id).label('users')
            )
            .where(User.created_at >= thirty_days_ago)
            .group_by(func.date(User.created_at))
            .order_by(func.date(User.created_at))
        )
        
        user_growth = [
            {"date": row.date.isoformat(), "users": row.users}
            for row in user_growth_result
        ]
        
        # Get popular challenges
        popular_challenges = await self.get_challenges(status="active")
        popular_challenges = popular_challenges[:3]  # Top 3
        
        # Get recent achievements
        recent_achievements = await self.get_all_achievements()
        recent_achievements = recent_achievements[:3]  # Top 3
        
        return {
            "totalUsers": total_users,
            "totalFootprints": total_footprints,
            "co2Saved": co2_saved,
            "treesPlanted": int(co2_saved / 22),  # Rough calculation: 22kg CO2 per tree per year
            "activeChallenges": active_challenges,
            "userGrowth": user_growth,
            "popularChallenges": popular_challenges,
            "recentAchievements": recent_achievements
        }
    
    async def get_leaderboard(
        self,
        leaderboard_type: str = "global",
        limit: int = 50
    ) -> List[Dict[str, Any]]:
        """Get leaderboard data"""
        query = select(User).where(User.is_active == True)
        query = query.order_by(desc(User.total_points))
        query = query.limit(limit)
        
        result = await self.session.execute(query)
        users = result.scalars().all()
        
        leaderboard = []
        for rank, user in enumerate(users, 1):
            # Get user's achievement count
            achievements_count_result = await self.session.execute(
                select(func.count(UserAchievement.id))
                .where(
                    and_(
                        UserAchievement.user_id == user.id,
                        UserAchievement.is_completed == True
                    )
                )
            )
            achievements_count = achievements_count_result.scalar() or 0
            
            leaderboard.append({
                "rank": rank,
                "userId": user.id,
                "userName": user.full_name or user.username,
                "userAvatar": user.avatar_url or "👤",
                "points": user.total_points,
                "level": user.level,
                "achievements": achievements_count,
                "location": "",  # Could be added to user model
                "streak": user.streak_days
            })
        
        return leaderboard
    
    # ----------------------------
    # Helper Methods
    # ----------------------------
    
    async def _update_user_streak(self, user_id: str) -> None:
        """Update user's streak based on recent footprint entries"""
        # Get user's recent footprints
        yesterday = datetime.now(timezone.utc) - timedelta(days=1)
        today = datetime.now(timezone.utc)
        
        # Check if user logged yesterday
        yesterday_entry = await self.session.execute(
            select(CarbonFootprint).where(
                and_(
                    CarbonFootprint.user_id == user_id,
                    CarbonFootprint.date >= yesterday.replace(hour=0, minute=0, second=0),
                    CarbonFootprint.date < today.replace(hour=0, minute=0, second=0)
                )
            )
        )
        
        user = await self.get_user_by_id(user_id)
        if not user:
            return
        
        if yesterday_entry.scalar_one_or_none():
            # Continue streak
            user.streak_days += 1
        else:
            # Reset streak
            user.streak_days = 1
        
        await self.session.commit()
    
    async def _award_points(self, user_id: str, points: int) -> None:
        """Award points to user"""
        user = await self.get_user_by_id(user_id)
        if user:
            user.total_points += points
            
            # Update level based on points
            if user.total_points >= 1000:
                user.level = "Expert"
            elif user.total_points >= 500:
                user.level = "Advanced"
            elif user.total_points >= 100:
                user.level = "Intermediate"
            else:
                user.level = "Beginner"
            
            await self.session.commit()


# ----------------------------
# Database Initialization
# ----------------------------

async def init_sample_data(session: AsyncSession) -> None:
    """Initialize sample data for development"""
    db_service = DatabaseService(session)
    
    # Create sample achievements
    achievements_data = [
        {
            "title": "First Steps",
            "description": "Complete your first carbon footprint calculation",
            "icon": "🌱",
            "category": "Getting Started",
            "points": 10,
            "rarity": "common"
        },
        {
            "title": "Eco Warrior",
            "description": "Reduce your carbon footprint by 20%",
            "icon": "⚔️",
            "category": "Reduction",
            "points": 50,
            "rarity": "rare"
        },
        {
            "title": "Green Streak",
            "description": "Log your footprint for 7 consecutive days",
            "icon": "🔥",
            "category": "Consistency",
            "points": 25,
            "rarity": "common"
        }
    ]
    
    for achievement_data in achievements_data:
        # Check if achievement already exists
        existing = await session.execute(
            select(Achievement).where(Achievement.title == achievement_data["title"])
        )
        if not existing.scalar_one_or_none():
            await db_service.create_achievement(**achievement_data)
    
    # Create sample challenges
    now = datetime.now(timezone.utc)
    challenges_data = [
        {
            "title": "Car-Free Week",
            "description": "Avoid using personal vehicles for one week",
            "category": "Transportation",
            "difficulty": "medium",
            "points": 100,
            "duration_days": 7,
            "start_date": now,
            "requirements": ["No personal car usage", "Use public transport or bike"],
            "rewards": ["Eco Warrior badge", "100 points"]
        },
        {
            "title": "Plant-Based Month",
            "description": "Eat only plant-based meals for 30 days",
            "category": "Food",
            "difficulty": "hard",
            "points": 300,
            "duration_days": 30,
            "start_date": now,
            "requirements": ["No meat or dairy", "Track all meals"],
            "rewards": ["Plant Hero badge", "300 points", "Special recognition"]
        }
    ]
    
    for challenge_data in challenges_data:
        # Check if challenge already exists
        existing = await session.execute(
            select(Challenge).where(Challenge.title == challenge_data["title"])
        )
        if not existing.scalar_one_or_none():
            await db_service.create_challenge(**challenge_data)
    
    await session.commit()
    print("Sample data initialized successfully!")