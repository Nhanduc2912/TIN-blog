import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import HomeView from '../views/HomeView.vue'
import CreatePostView from '../views/CreatePostView.vue'
import PostDetailView from '../views/PostDetailView.vue'
import ProfileView from '../views/ProfileView.vue'
import EditProfileView from '../views/EditProfileView.vue'
import EditPostView from '../views/EditPostView.vue'
import ForgotPasswordView from '../views/ForgotPasswordView.vue'
import SearchView from '../views/SearchView.vue'
import NotFoundView from '../views/NotFoundView.vue'
import UserProfileView from '../views/UserProfileView.vue'
import FriendsView from '../views/FriendsView.vue'
import SupportView from '../views/SupportView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },

    {
      path: '/home',
      name: 'home',
      component: HomeView,
    },
    // Truy cập đường dẫn gốc '/' sẽ tự động đẩy vào '/home'
    {
      path: '/',
      redirect: '/home',
    },
    {
      path: '/create-post',
      name: 'create-post',
      component: CreatePostView,
    },

    {
      path: '/post/:id',
      name: 'post-detail',
      component: PostDetailView,
    },

    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
    },
    {
      path: '/edit-profile',
      name: 'edit-profile',
      component: EditProfileView,
    },
    {
      path: '/edit-post/:id',
      name: 'edit-post',
      component: EditPostView,
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: ForgotPasswordView,
    },
    {
      path: '/search/',
      name: 'search',
      component: SearchView,
    },
    {
      // Cú pháp bắt mọi đường dẫn không tồn tại trong Vue Router 4
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
    {
      path: '/user/:id',
      name: 'user-profile',
      component: UserProfileView,
    },
    {
      path: '/friends',
      name: 'friends',
      component: FriendsView,
    },
    {
      path: '/support',
      name: 'support',
      component: SupportView,
    },
  ],
})

// NAVIGATION GUARD - "Người gác cổng"
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('tin_user')

  // ĐÃ SỬA Ở ĐÂY: Cho phép người chưa đăng nhập được vào thêm trang forgot-password
  const publicPages = ['login', 'register', 'forgot-password', 'not-found']
  const authRequired = !publicPages.includes(to.name)

  if (authRequired && !isAuthenticated) {
    // Nếu trang yêu cầu đăng nhập mà chưa có data -> Đá về Login
    next({ name: 'login' })
  } else if (!authRequired && isAuthenticated) {
    // Nếu đã đăng nhập rồi mà cứ quay lại Login/Register/Quên Pass -> Đá vào Home
    next({ name: 'home' })
  } else {
    // Hợp lệ thì cho qua
    next()
  }
})

export default router
