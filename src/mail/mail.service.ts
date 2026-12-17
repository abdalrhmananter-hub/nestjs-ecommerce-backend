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
                html: `
                        <div>
                        <h2>Hi ${email}</h2>
                        <p>
                            You Logged in to your account in ${today.toDateString()} at ${today.toLocaleTimeString()}
                        </p>
                        </div>
                        `
            })
        } catch (error) {
            console.log(error);
            throw new RequestTimeoutException();
        }
    }
}