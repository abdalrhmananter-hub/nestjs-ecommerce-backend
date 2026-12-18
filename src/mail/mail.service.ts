import { MailerService } from "@nestjs-modules/mailer";
import { Injectable, RequestTimeoutException } from "@nestjs/common";


@Injectable()
export class MailService {
    constructor(
        private readonly mailerService: MailerService
    ) { }



    /**
     * Send email to the logged in user
     * @param user Logged in user
     */
    public async sendLogInEmail(email:string) {
        try {
            const today = new Date();
            await this.mailerService.sendMail({
                to: email,
                from: 'no-reply@my-nestjs-app.com',
                subject: `log in`,
                template: 'login',
                context:{email,today}
            })
        } catch (error) {
            console.log(error);
            throw new RequestTimeoutException();
        }
    }

    /**
     * Sending verifying email template 
     * @param email The email of the user
     * @param link  link with ID of the user and verification token
     */
    public async sendVerifyEmailTemplate(email:string , link:string) {
        try {
            await this.mailerService.sendMail({
                to: email,
                from: 'no-reply@my-nestjs-app.com',
                subject: `Verify your account`,
                template: 'verify-email',
                context:{link}
            })
        } catch (error) {
            console.log(error);
            throw new RequestTimeoutException();
        }
    }


    /**
     * Sending reset password template
     * @param email Email of the user
     * @param resetPasswordlink link with the id of the user and reset password token
     */
    public async sendResetPasswordTemplate(email:string , resetPasswordlink:string) {
        try {
            await this.mailerService.sendMail({
                to: email,
                from: 'no-reply@my-nestjs-app.com',
                subject: `Reset password`,
                template: 'reset-password',
                context:{resetPasswordlink}
            })
        } catch (error) {
            console.log(error);
            throw new RequestTimeoutException();
        }
    }
}