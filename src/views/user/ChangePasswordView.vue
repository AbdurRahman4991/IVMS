<template>
    <div v-if="user.is_first_login" class="min-h-screen flex items-center justify-center bg-gray-100 px-4">
        <div
            class="relative w-full max-w-md bg-white/80 backdrop-blur-xl shadow-xl border border-white/40 rounded-2xl p-8">
            <!-- Smart Close Button -->
            <button @click="store.logout()" class="absolute top-3 right-3 group" title="Logout">

                <div class="w-9 h-9 flex items-center justify-center rounded-full 
                bg-white/70 backdrop-blur shadow-md border border-gray-200 
                text-gray-700 text-lg font-bold transition-all 
                group-hover:bg-red-600 group-hover:text-white 
                group-hover:shadow-red-300 group-hover:scale-110">
                    ✕
                </div>
            </button>


            <h2 class="text-3xl font-extrabold text-center text-gray-800 mb-7">
                Change Password
            </h2>
            <el-form :model="form" :rules="rules" ref="formRef" label-position="top">

                <!-- Current Password -->
                <el-form-item label="Current Password" prop="old_password">
                    <el-input v-model="form.old_password" type="password" placeholder="Enter current password"
                        show-password prefix-icon="el-icon-lock" />
                    <p v-if="errors.old_password" class="text-red-500 text-sm mt-1">
                        {{ errors.old_password }}
                    </p>
                </el-form-item>

                <!-- New Password -->
                <el-form-item label="New Password" prop="password">
                    <el-input v-model="form.password" type="password" placeholder="Enter new password" show-password
                        prefix-icon="el-icon-lock" />
                    <p v-if="errors.password" class="text-red-500 text-sm mt-1">{{ errors.password }}</p>
                </el-form-item>

                <!-- Confirm Password -->
                <el-form-item label="Confirm Password" prop="password_confirmation">
                    <el-input v-model="form.password_confirmation" type="password" placeholder="Confirm new password"
                        show-password prefix-icon="el-icon-lock" />
                    <p v-if="errors.password_confirmation" class="text-red-500 text-sm mt-1">
                        {{ errors.password_confirmation }}
                    </p>
                </el-form-item>

                <!-- Submit -->
                <el-button :loading="loading" class="w-full !bg-[var(--save-btn-bg)] !text-[var(--save-btn-color)] border-none hover:opacity-90 font-bold !h-12 !rounded-xl shadow-sm" @click="submitPassword">
                    Update Password
                </el-button>

            </el-form>
        </div>
    </div>
</template>

<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/user/auth";

const router = useRouter();
const store = useAuthStore();

const user = JSON.parse(localStorage.getItem("user")) || {};

const form = reactive({
    old_password: "",
    password: "",
    password_confirmation: ""
});

const errors = reactive({
    old_password: "",
    password: "",
    password_confirmation: ""
});

const loading = ref(false);
const rules = {
    old_password: [{ required: true, message: "Current password is required", trigger: "blur" }],
    password: [{ required: true, message: "New password is required", trigger: "blur" }],
    password_confirmation: [
        { required: true, message: "Confirm password is required", trigger: "blur" },
    ],
};
async function submitPassword() {
    loading.value = true

    // clear previous errors
    Object.keys(errors).forEach(key => errors[key] = "")

    try {
        const success = await store.ChangePassword(store.user.id, form.old_password, form.password, form.password_confirmation)
        // ✅ redirect only on success
        if (success) {

            router.replace('/')
        } else {
            store.logout()
        }
    } catch (error) {
        console.error('Change password failed', error)
    } finally {
        loading.value = false
    }
}





</script>