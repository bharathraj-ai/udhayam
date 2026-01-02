
async function main() {
    const email = "superadmin@udhayam.com"
    const password = "Password123!"

    console.log(`Testing login API for ${email}...`)

    try {
        const response = await fetch("http://localhost:10000/api/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
        })

        const data = await response.json()

        if (response.ok) {
            console.log("✅ Login API Success!")
            console.log("User:", data.user)
        } else {
            console.error("❌ Login API Failed!")
            console.error("Status:", response.status)
            console.error("Error:", data.error)
        }
    } catch (error) {
        console.error("❌ Network or Script Error:", error)
    }
}

main()
