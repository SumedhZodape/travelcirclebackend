import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "sumedhzodape143@gmail.com",
        pass: ""
    }
})


export default async (to, subject, text, name) =>{
    return await transporter.sendMail({
        from: `Travel Circle <sumedhzodape143@gmail.com>`,
        to,
        subject,
        text,
        html: `<!DOCTYPE html>
                <html lang="en">
                <body>
                    <h2>Registration Successful</h2>
                    <p>Hello <strong>${name}</strong>,</p>
                    <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRbrBLuon6Mtd2PW-7pIUJnklB8uWDXp2IeIyskLPxRA&s=10" alt="" height="100px">
                    <p>Your account has been successfully registered.</p>
                    <p>You can log in and start using our TravelCircle application.</p>
                    <br/>
                    <p>Thank you,</p><br/>
                    <strong>TravelCircle Team</strong>
                </body>
                </html>`
    })
}

